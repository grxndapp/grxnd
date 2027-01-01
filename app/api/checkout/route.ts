import { getCurrentUser } from '@/app/actions/user';
import { firstPaymentDay, getProOffer, PRO_PRICE, TRIAL_DAYS } from '@/lib/proOffer';
import { recordUsage, trackServerError } from '@/lib/tracking';
import { after, NextResponse } from 'next/server';
import Stripe from 'stripe';

// The Stripe coupon that takes £3.00 off the first invoice, so the first month is £0.99.
// It has to exist in Stripe with exactly this ID and a duration of "once".
const FIRST_MONTH_COUPON = 'FIRST_MONTH_99P';

export async function POST() {
   try {
      const user = await getCurrentUser();
      if (!user) return NextResponse.json({ error: 'Please sign in first' }, { status: 401 });

      const customerId = user.stripeCustomerId;
      if (!customerId) throw new Error('User has no Stripe customer ID');

      const secretKey = process.env.STRIPE_SECRET_KEY;
      const priceId = 'price_1USRXeE7sK0TWDbZHmmMMubQ';
      const appUrl = process.env.NEXTAUTH_URL;

      if (!secretKey || !priceId || !appUrl) throw new Error('Missing Stripe Checkout configuration');

      const stripe = new Stripe(secretKey);

      // Direct existing subscribers to billing management instead
      // of creating another subscription.
      let subscribedBefore = Boolean(user.subscribedAt);
      for await (const subscription of stripe.subscriptions.list({
         customer: customerId,
         status: 'all',
         limit: 100,
      })) {
         if (subscription.status !== 'canceled' && subscription.status !== 'incomplete_expired') {
            return NextResponse.json({
               error: 'You already have a subscription. Manage your existing subscription instead.',
            }, { status: 409 });
         }
         // incomplete_expired means they never paid, so they still count as new.
         if (subscription.status === 'canceled') subscribedBefore = true;
      }

      const offer = getProOffer(subscribedBefore);

      // This ties Checkout to their existing Stripe customer.
      const session = await stripe.checkout.sessions.create({
         mode: 'subscription',
         customer: customerId,
         line_items: [{
            price: priceId,
            quantity: 1,
         }],
         // New subscribers only: 7 days free (£0.99 for the first month before 1 January 2027). £3.99 a month after that.
         ...(offer === '99p' && { discounts: [{ coupon: FIRST_MONTH_COUPON }] }),
         ...(offer === 'trial' && {
            subscription_data: { trial_period_days: TRIAL_DAYS },
            // Always take a card, so Pro carries on when the trial ends.
            payment_method_collection: 'always' as const,
            // UK rules: right by the button, they agree to what they will pay.
            custom_text: { submit: {
               message: `By starting your free trial you agree to pay ${PRO_PRICE} every month from ${firstPaymentDay()} until you cancel. Cancel before then and you pay nothing.`,
            } },
         }),
         success_url: new URL('/home?checkout=success', appUrl).toString(),
         cancel_url: new URL('/home?checkout=cancelled', appUrl).toString(),
      });
      if (!session.url) throw new Error('Stripe returned no Checkout URL');

      after(() => recordUsage(user.userid, 'website', 'purchase_started'));
      return NextResponse.json({ url: session.url });
   } catch (error: unknown) {
      console.error('Checkout creation failed', { message: error instanceof Error ? error.message : 'Unknown error' });
      await trackServerError(error, 'Checkout');
      return NextResponse.json({ error: 'Unable to start checkout. Please try again.' }, { status: 500 });
   }
}
