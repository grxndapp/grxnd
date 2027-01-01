import { z } from "zod";
import { signInWithPassword, TOO_MANY_ATTEMPTS, TOO_MANY_ATTEMPTS_MESSAGE } from "@/lib/passwordSignIn";
import { authPayload } from "@/lib/mobile/users";
import { fail, ok, publicRoute, readJson } from "@/lib/mobile/http";

// Same check as the NextAuth credentials provider in lib/authOptions.ts.
export async function POST (request: Request) {
   return publicRoute(async () => {
      const { email, password } = await readJson(request, z.object({
         email: z.string().trim().min(1),
         password: z.string().min(1),
      }));

      const user = await signInWithPassword(email, password);
      if (user === TOO_MANY_ATTEMPTS) return fail("too_many_attempts", TOO_MANY_ATTEMPTS_MESSAGE);
      if (!user) return fail("unauthorized", "Incorrect email or password.");
      return ok(await authPayload(user));
   });
}
