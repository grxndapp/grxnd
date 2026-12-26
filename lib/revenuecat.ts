import Stripe from "stripe";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { usersTable } from "@/db/schemas";
import { paidAccess } from "@/lib/paidAccess";

// RevenueCat (App Store / Google Play) Pro access. Stripe stays the web's billing.
// Both feed the same users.is_subscribed flag, so each side checks the other before revoking.

export const PRO_ENTITLEMENT = process.env.REVENUECAT_ENTITLEMENT_ID ?? "pro";

export function revenueCatConfigured () {
   return Boolean(process.env.REVENUECAT_SECRET_API_KEY);
}

/**
 * RevenueCat's view of this app user's (our users.userid) Pro entitlement:
 * "active", "expired" (they had it, it ran out), "none" (never bought in the app),
 * or null when RevenueCat isn't configured or can't be reached.
 */
export async function revenueCatProStatus (appUserId: string): Promise<"active" | "expired" | "none" | null> {
   const key = process.env.REVENUECAT_SECRET_API_KEY;
   if (!key) return null;

   try {
      const res = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(appUserId)}`, {
         headers: { Authorization: `Bearer ${key}`, Accept: "application/json" },
         cache: "no-store",
      });
      if (!res.ok) {
         console.error("[revenuecat] subscriber lookup failed", res.status);
         return null;
      }
      const body = await res.json() as {
         subscriber?: { entitlements?: Record<string, { expires_date: string | null; grace_period_expires_date?: string | null }> };
      };
      const entitlement = body.subscriber?.entitlements?.[PRO_ENTITLEMENT];
      if (!entitlement) return "none";
      const until = entitlement.grace_period_expires_date ?? entitlement.expires_date;
      return (until === null || new Date(until).getTime() > Date.now()) ? "active" : "expired";
   } catch (err) {
      console.error("[revenuecat] subscriber lookup error", err);
      return null;
   }
}

export async function stripeHasActiveSubscription (customerId: string | null | undefined) {
   if (!customerId || !process.env.STRIPE_SECRET_KEY) return false;
   const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
   const subs = await stripe.subscriptions.list({ customer: customerId, status: "active", limit: 1 });
   return subs.data.length > 0;
}

/**
 * Recalculate and store Pro access for one user after an in-app purchase change.
 * `fallback` is used when RevenueCat's API isn't available (no secret key set).
 *
 * Access is only taken away when RevenueCat says an in-app entitlement EXPIRED and
 * Stripe has no active subscription. Users who never bought in the app keep whatever
 * the web gave them (Stripe, lifetime or an admin gift).
 */
export async function syncProAccess (userid: string, fallback?: boolean) {
   const [user] = await db.select().from(usersTable).where(eq(usersTable.userid, userid)).limit(1);
   if (!user) return null;

   const status = await revenueCatProStatus(userid);
   const rcPro = status === "active" ? true
      : status === "expired" ? false
      : status === "none" ? undefined
      : fallback;
   if (rcPro === undefined) return Boolean(user.is_subscribed); // nothing to go on, leave as is
   const isPaying = Boolean(user.subscribedAt && !user.subscriptionEndedAt);
   if (rcPro === false && !user.is_subscribed && !isPaying) return false;

   const hasPro = rcPro || await stripeHasActiveSubscription(user.stripeCustomerId);
   // isPaying also catches someone who was given Pro and has now bought it.
   if (Boolean(user.is_subscribed) !== hasPro || isPaying !== hasPro) {
      await db.update(usersTable).set(paidAccess(hasPro)).where(eq(usersTable.userid, userid));
   }
   return hasPro;
}

/** Our users whose userid is one of these RevenueCat ids (anonymous ids are skipped). */
export async function usersForAppUserIds (ids: (string | null | undefined)[]) {
   const candidates = Array.from(new Set(ids.filter((id): id is string => Boolean(id) && !id!.startsWith("$RCAnonymousID"))));
   if (candidates.length === 0) return [];
   return db.select({ userid: usersTable.userid }).from(usersTable).where(inArray(usersTable.userid, candidates));
}
