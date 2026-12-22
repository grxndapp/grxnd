import { syncProAccess } from "@/lib/revenuecat";
import { authed, ok } from "@/lib/mobile/http";

// Call right after a purchase or restore in the app, so Pro unlocks without waiting for the webhook.
export async function POST () {
   return authed(async user => {
      const hasPro = await syncProAccess(user.userid!);
      return ok({ isSubscribed: Boolean(hasPro) });
   });
}
