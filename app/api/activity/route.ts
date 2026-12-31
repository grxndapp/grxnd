import { getCurrentUser } from "@/app/actions/user";
import { activityBody, saveActivity } from "@/lib/tracking";

// The website tells us about paywall views and errors here (lib/activity.ts). Signed-out visitors are ignored.
export async function POST (request: Request) {
   const body = activityBody.safeParse(await request.json().catch(() => null));
   if (!body.success) return new Response(null, { status: 400 });

   const user = await getCurrentUser();
   if (user) await saveActivity(user.userid, "website", body.data);
   return new Response(null, { status: 204 });
}
