import { NextResponse } from 'next/server';
import { setUserAccessById } from '@/app/actions/billing-user';
import { sendSubscriptionCancellationEmail, sendSubscriptionSuccessEmail } from '@/lib/sendMail';
import { sendFirstPaymentEmail, sendTrialEndingEmail, sendTrialStartedEmail } from '@/lib/proEmails';
import Stripe from 'stripe'
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { usersTable } from '@/db/schemas';
import { revenueCatProStatus, stripeHasActiveSubscription } from '@/lib/revenuecat';
import { recordUsage } from '@/lib/tracking';
import { trackStripeTrial } from '@/lib/trials';

// Use Stripe secret key from env
const secretKey = process.env.STRIPE_SECRET_KEY!;
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

if (!secretKey || !webhookSecret) {
   throw new Error('Missing Stripe environment variables');
}

const stripe = new Stripe(secretKey);

const idOf = (customer: string | { id: string } | null) => typeof customer === 'string' ? customer : customer?.id ?? null;

/** Null when nobody has this customer. A database problem throws instead, so Stripe sends the event again. */
async function findUser (customerId: string) {
   const [user] = await db.select().from(usersTable).where(eq(usersTable.stripeCustomerId, customerId)).limit(1);
   return user ?? null;
}

const fromStripeTime = (seconds: number) => new Date(seconds * 1000);

/** The subscription an invoice is for. Older Stripe API versions keep it in a different place. */
async function getInvoiceSubscription (invoice: Stripe.Invoice): Promise<Stripe.Subscription | null> {
   const subscription = invoice.parent?.subscription_details?.subscription ?? (invoice as { subscription?: string }).subscription;
   if (!subscription) return null;
   return typeof subscription === 'string' ? stripe.subscriptions.retrieve(subscription) : subscription;
}

/** When the free trial ends, if this checkout started one. */
async function getTrialEnd ({ subscription }: Stripe.Checkout.Session) {
   if (!subscription) return null;
   const { status, trial_end } = typeof subscription === 'string' ? await stripe.subscriptions.retrieve(subscription) : subscription;
   return status === 'trialing' ? trial_end : null;
}

/** True when this update is the moment they cancelled. Pro carries on until the end of what they paid for, or of the trial. */
function justCancelled (event: Stripe.CustomerSubscriptionUpdatedEvent) {
   const before = event.data.previous_attributes;
   return event.data.object.cancel_at !== null
      && (before?.cancel_at === null || before?.cancel_at_period_end === false);
}

export async function POST(req: Request) {
   const body = await req.text();
   const signature = req.headers.get('stripe-signature');

   if (!signature) {
      return NextResponse.json({ error: 'Missing Stripe signature' }, { status: 400 });
   }

   let event: Stripe.Event;
   // verify Stripe event is legit
   try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
   } catch (error) {
      console.error('Stripe signature verification failed', error);
      return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 });
   }

   try {
      // Did someone just pay for the first time after their free trial? Access is worked out from the events below.
      if (event.type === 'invoice.paid') {
         const invoice = event.data.object;
         const payerId = idOf(invoice.customer);
         const payer = payerId ? await findUser(payerId) : null;
         if (!payer?.userid) return NextResponse.json({ received: true });
         await trackStripeTrial(event, payer.userid, stripe);

         if (invoice.amount_paid > 0 && invoice.billing_reason === 'subscription_cycle') {
            const trialEnd = (await getInvoiceSubscription(invoice))?.trial_end;
            // The first invoice is made as the trial ends. Later ones are a month or more after it.
            const twoDays = 2 * 24 * 60 * 60;
            if (trialEnd && invoice.created < trialEnd + twoDays) await sendFirstPaymentEmail(payer, 'website');
         }
         return NextResponse.json({ received: true });
      }

      // Stripe sends this 3 days before a free trial ends.
      if (event.type === 'customer.subscription.trial_will_end') {
         const { customer, status, cancel_at, trial_end } = event.data.object;
         // Nothing to pay, so nothing to remind them about.
         if (status !== 'trialing' || cancel_at || !trial_end) return NextResponse.json({ received: true, ignored: true });
         const user = await findUser(idOf(customer)!);
         if (user) await sendTrialEndingEmail(user, fromStripeTime(trial_end));
         return NextResponse.json({ received: true });
      }

      let customerReference: | string | Stripe.Customer | Stripe.DeletedCustomer | null;

      if (event.type === 'checkout.session.completed') {
         const session = event.data.object;
         if (session.mode !== 'subscription') return NextResponse.json({ received: true, ignored: true });
         customerReference = session.customer;
      } else if (event.type === 'customer.subscription.deleted') {
         const subscription = event.data.object;
         customerReference = subscription.customer;
      } else if (event.type === 'customer.subscription.updated') {
         const subscription = event.data.object;
         customerReference = subscription.customer;
      } else {
         return NextResponse.json({ received: true, ignored: true });
      }

      const customerId = idOf(customerReference);
      const user = customerId ? await findUser(customerId) : null;
      // Deleting an account removes its Stripe customer, which ends the subscription and sends us here with nobody to update.
      if (!customerId || !user?.userid) {
         console.warn('Stripe event for nobody in Grxnd', { eventId: event.id, eventType: event.type });
         return NextResponse.json({ received: true, ignored: true });
      }

      // Use current customer-wide state, not the status of an old event.
      // Keep Pro if they also have an active in-app (RevenueCat) subscription.
      const hasAccess = await stripeHasActiveSubscription(customerId)
         || (await revenueCatProStatus(user.userid)) === "active";
      const previouslyHadAccess = Boolean(user.is_subscribed);

      // Always persist the calculated state.
      // Your helper must treat "already has this value" as success.
      const updated = await setUserAccessById(user.userid, hasAccess);
      if (!updated) throw new Error('Failed to update user subscription access');

      if (event.type === 'checkout.session.completed') await recordUsage(user.userid, 'website', 'purchase_completed');
      await trackStripeTrial(event, user.userid, stripe);

      // These helpers catch email failures internally.
      const trialEnd = event.type === 'checkout.session.completed' ? await getTrialEnd(event.data.object) : null;
      if (trialEnd) {
         await sendTrialStartedEmail(user, fromStripeTime(trialEnd));
      } else if (!previouslyHadAccess && hasAccess && !(event.type === 'customer.subscription.updated' && event.data.object.status === 'trialing')) {
         await sendSubscriptionSuccessEmail(user as User);
      } else if (event.type === 'customer.subscription.updated' && justCancelled(event)) {
         // UK rules: confirm it within 24 hours of them cancelling, not when Pro runs out.
         await sendSubscriptionCancellationEmail(user as User, fromStripeTime(event.data.object.cancel_at!));
      } else if (event.type === 'customer.subscription.deleted' && event.data.object.cancel_at === null && previouslyHadAccess && !hasAccess) {
         // Ended straight away, so they haven't had the email above.
         await sendSubscriptionCancellationEmail(user as User);
      }

      console.info('Stripe access synchronized', {
         eventId: event.id,
         eventType: event.type,
         customerId,
         userId: user.userid,
         previouslyHadAccess,
         hasAccess,
      });

      return NextResponse.json({ received: true });
   } catch (error: unknown) {
      console.error('Stripe webhook processing failed', {
         eventId: event.id,
         eventType: event.type,
         message: error instanceof Error ? error.message : 'Unknown error',
      });
      return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
   }
}