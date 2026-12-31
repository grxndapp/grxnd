import type Stripe from "stripe";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { usageEventsTable } from "@/db/schemas";
import { recordUsage, type Platform } from "@/lib/tracking";

// Follows the 7 day free trial for /admin/stats: who started one, who paid after it, and who left.
// Called by the payment webhooks. It only takes notes: it never changes anyone's access, and it never throws.

/** They turned the trial off, or it ended without a payment. If they pay after all, the stats count them as paid. */
async function setLeft (userid: string, platform: Platform, left: boolean) {
   if (left) return recordUsage(userid, platform, "trial_left");
   await db.delete(usageEventsTable).where(and(
      eq(usageEventsTable.userid, userid), eq(usageEventsTable.platform, platform), eq(usageEventsTable.event, "trial_left"),
   ));
}

/** The website. Needs the invoice.paid event switched on for the webhook in Stripe. */
export async function trackStripeTrial (event: Stripe.Event, userid: string, stripe: Stripe) {
   try {
      if (event.type === "checkout.session.completed") {
         const id = event.data.object.subscription;
         if (!id) return;
         const subscription = typeof id === "string" ? await stripe.subscriptions.retrieve(id) : id;
         if (subscription.status === "trialing") await recordUsage(userid, "website", "trial_started");
      } else if (event.type === "customer.subscription.updated") {
         const subscription = event.data.object;
         if (subscription.status === "trialing") {
            await setLeft(userid, "website", subscription.cancel_at_period_end || subscription.cancel_at !== null);
         }
      } else if (event.type === "customer.subscription.deleted") {
         if (event.data.object.trial_end) await setLeft(userid, "website", true);
      } else if (event.type === "invoice.paid") {
         // The trial's own invoice is for nothing. The first real one comes when the trial is over.
         const invoice = event.data.object;
         if (invoice.amount_paid <= 0 || invoice.billing_reason !== "subscription_cycle") return;

         const noted = await db.select({ event: usageEventsTable.event }).from(usageEventsTable)
            .where(and(eq(usageEventsTable.userid, userid), eq(usageEventsTable.platform, "website")));
         if (!noted.some(row => row.event === "trial_started") || noted.some(row => row.event === "trial_paid")) return;

         // Older Stripe API versions keep the subscription in a different place.
         const id = invoice.parent?.subscription_details?.subscription ?? (invoice as { subscription?: string }).subscription;
         if (!id) return;
         const subscription = typeof id === "string" ? await stripe.subscriptions.retrieve(id) : id;
         if (subscription.trial_end) await recordUsage(userid, "website", "trial_paid");
      }
   } catch (err) {
      console.error("[trials] couldn't track a website trial", err);
   }
}

type AppPurchaseEvent = { type: string; period_type?: string; is_trial_conversion?: boolean; store?: string; environment?: string };

/** The app, from RevenueCat's events. Test purchases aren't counted. */
export async function trackAppTrial (event: AppPurchaseEvent, userid: string) {
   try {
      if (event.environment === "SANDBOX" || event.store === "STRIPE") return;
      if (event.type === "RENEWAL" && event.is_trial_conversion) return await recordUsage(userid, "app", "trial_paid");
      if (event.period_type !== "TRIAL") return;
      if (event.type === "INITIAL_PURCHASE") await recordUsage(userid, "app", "trial_started");
      if (event.type === "CANCELLATION" || event.type === "EXPIRATION") await setLeft(userid, "app", true);
      if (event.type === "UNCANCELLATION") await setLeft(userid, "app", false);
   } catch (err) {
      console.error("[trials] couldn't track an app trial", err);
   }
}
