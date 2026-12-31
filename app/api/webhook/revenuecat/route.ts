import crypto from "crypto";
import { NextResponse } from "next/server";
import { PRO_ENTITLEMENT, revenueCatConfigured, syncProAccess, usersForAppUserIds } from "@/lib/revenuecat";
import { trackAppTrial } from "@/lib/trials";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { usersTable } from "@/db/schemas";
import { sendFirstPaymentEmail } from "@/lib/proEmails";

// RevenueCat → Grxnd. Set this URL in RevenueCat > Integrations > Webhooks, with an
// Authorization header value equal to REVENUECAT_WEBHOOK_AUTH.

const GRANT_EVENTS = new Set([
   "INITIAL_PURCHASE", "RENEWAL", "UNCANCELLATION", "NON_RENEWING_PURCHASE", "PRODUCT_CHANGE",
   "SUBSCRIPTION_EXTENDED", "TEMPORARY_ENTITLEMENT_GRANT", "REFUND_REVERSED",
]);
const REVOKE_EVENTS = new Set(["EXPIRATION"]);

type RevenueCatEvent = {
   type: string;
   id?: string;
   app_user_id?: string;
   original_app_user_id?: string;
   aliases?: string[];
   transferred_from?: string[];
   transferred_to?: string[];
   entitlement_ids?: string[] | null;
   expiration_at_ms?: number | null;
   environment?: string;
   store?: string;
   period_type?: string;
   is_trial_conversion?: boolean;
};

function safeEqual (a: string, b: string) {
   const ab = Buffer.from(a), bb = Buffer.from(b);
   return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

function validSignature (header: string | null, rawBody: string, secret: string) {
   if (!header) return false;
   const parts = Object.fromEntries(header.split(",").map(p => p.trim().split("=") as [string, string]));
   if (!parts.t || !parts.v1) return false;
   if (Math.abs(Date.now() / 1000 - Number(parts.t)) > 5 * 60) return false;
   const expected = crypto.createHmac("sha256", secret).update(`${parts.t}.${rawBody}`).digest("hex");
   return safeEqual(expected, parts.v1);
}

export async function POST (request: Request) {
   const expectedAuth = process.env.REVENUECAT_WEBHOOK_AUTH;
   if (!expectedAuth) {
      console.error("[revenuecat] REVENUECAT_WEBHOOK_AUTH is not set");
      return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
   }
   if (!safeEqual(request.headers.get("authorization") ?? "", expectedAuth)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
   }

   const rawBody = await request.text();
   const signingSecret = process.env.REVENUECAT_WEBHOOK_SIGNING_SECRET;
   if (signingSecret && !validSignature(request.headers.get("x-revenuecat-webhook-signature"), rawBody, signingSecret)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
   }

   let event: RevenueCatEvent;
   try {
      event = (JSON.parse(rawBody) as { event: RevenueCatEvent }).event;
      if (!event?.type) throw new Error("No event");
   } catch {
      return NextResponse.json({ error: "Invalid body" }, { status: 400 });
   }

   if (event.type === "TEST") return NextResponse.json({ received: true, test: true });

   // GUESS: sandbox purchases also unlock Pro, so you can test on your phone.
   // Set REVENUECAT_IGNORE_SANDBOX=1 once you're live if you want production only.
   if (process.env.REVENUECAT_IGNORE_SANDBOX === "1" && event.environment === "SANDBOX") {
      return NextResponse.json({ received: true, ignored: "sandbox" });
   }

   try {
      const users = await usersForAppUserIds([
         event.app_user_id, event.original_app_user_id,
         ...(event.aliases ?? []), ...(event.transferred_from ?? []), ...(event.transferred_to ?? []),
      ]);

      if (users.length === 0) {
         // Usually a purchase made before Purchases.logIn(userid). Don't make RevenueCat retry forever.
         console.warn("[revenuecat] no Grxnd user for event", { id: event.id, type: event.type, appUserId: event.app_user_id });
         return NextResponse.json({ received: true, matched: 0 });
      }

      // Without the RevenueCat API key, decide from the event itself.
      let fallback: boolean | undefined;
      if (!revenueCatConfigured()) {
         const forPro = !event.entitlement_ids || event.entitlement_ids.includes(PRO_ENTITLEMENT);
         const notExpired = !event.expiration_at_ms || event.expiration_at_ms > Date.now();
         if (forPro && GRANT_EVENTS.has(event.type) && notExpired) fallback = true;
         if (forPro && REVOKE_EVENTS.has(event.type)) fallback = false;
      }

      const results = await Promise.all(users.map(async u => ({ userid: u.userid, hasPro: await syncProAccess(u.userid!, fallback) })));
      await Promise.all(users.map(u => trackAppTrial(event, u.userid!)));

      // Apple sends the trial reminder and pays refunds, but doesn't say it sends this notice.
      if (event.type === "RENEWAL" && event.is_trial_conversion && event.environment !== "SANDBOX" && event.store === "APP_STORE") {
         const buyerId = users.find(u => u.userid === event.app_user_id)?.userid ?? users[0].userid!;
         const [buyer] = await db.select({ name: usersTable.name, email: usersTable.email }).from(usersTable).where(eq(usersTable.userid, buyerId)).limit(1);
         if (buyer) await sendFirstPaymentEmail(buyer, "app");
      }
      console.info("[revenuecat] access synchronised", { id: event.id, type: event.type, results });
      return NextResponse.json({ received: true, matched: results.length });
   } catch (err) {
      console.error("[revenuecat] webhook failed", { id: event.id, type: event.type, message: err instanceof Error ? err.message : err });
      return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
   }
}
