import { mePayload } from "@/lib/mobile/users";
import { authed, ok } from "@/lib/mobile/http";

export async function GET () {
   return authed(async user => ok(await mePayload(user as any)));
}
