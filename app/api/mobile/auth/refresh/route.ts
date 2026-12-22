import { authPayload } from "@/lib/mobile/users";
import { authed, ok } from "@/lib/mobile/http";

// Swap a still-valid token for a new 30-day one.
export async function POST () {
   return authed(async user => {
      const { token } = await authPayload(user as any);
      return ok({ token });
   });
}
