import { activityBody, saveActivity } from "@/lib/tracking";
import { authed, ok, readJson } from "@/lib/mobile/http";

// The app tells us about paywall views, started purchases and crashes here.
export async function POST (request: Request) {
   return authed(async user => {
      await saveActivity(user.userid, "app", await readJson(request, activityBody));
      return ok({ ok: true });
   });
}
