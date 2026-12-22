import { z } from "zod";
import { createUserAccountFromGoogleAuth, getUserByEmail } from "@/app/actions/user";
import { verifyGoogleIdToken } from "@/lib/mobile/google";
import { authPayload } from "@/lib/mobile/users";
import { fail, ok, publicRoute, readJson } from "@/lib/mobile/http";

const schema = z.object({
   idToken: z.string().min(1),
   // Only used when this sign-in creates a new account (the web keeps these in a cookie).
   studentType: z.enum(["high-school", "uni"]).optional(),
   referralChannel: z.enum(["tiktok", "instagram", "google", "chatgpt", "friends", "other"]).optional(),
});

export async function POST (request: Request) {
   return publicRoute(async () => {
      const body = await readJson(request, schema);

      let google: Awaited<ReturnType<typeof verifyGoogleIdToken>>;
      try {
         google = await verifyGoogleIdToken(body.idToken);
      } catch (err) {
         console.error("[mobile-api] Google token rejected", err instanceof Error ? err.message : err);
         return fail("unauthorized", "Google sign-in failed. Please try again.");
      }
      if (!google) return fail("unauthorized", "Your Google email isn't verified.");

      // Same as the web's NextAuth signIn callback: creates the account if it doesn't exist.
      const allowed = await createUserAccountFromGoogleAuth({
         name: google.name, email: google.email,
         studentType: body.studentType!, referralChannel: body.referralChannel!,
      });
      if (!allowed) return fail("server_error", "Google sign-in failed. Please try again.");

      const user = await getUserByEmail(google.email);
      if (!user) return fail("server_error", "Google sign-in failed. Please try again.");
      return ok(await authPayload(user as any));
   });
}
