import { z } from "zod";
import { eq } from "drizzle-orm";
import { createUserAccountFromGoogleAuth, getUserByEmail } from "@/app/actions/user";
import { db } from "@/db";
import { usersTable } from "@/db/schemas";
import { verifyAppleIdentityToken } from "@/lib/mobile/apple";
import { authPayload } from "@/lib/mobile/users";
import { fail, ok, publicRoute, readJson } from "@/lib/mobile/http";

const schema = z.object({
   identityToken: z.string().min(1),
   // Apple only gives the app the name the first time someone signs in.
   name: z.string().trim().max(60).optional(),
   studentType: z.enum(["high-school", "uni"]).optional(),
   referralChannel: z.enum(["tiktok", "instagram", "google", "chatgpt", "friends", "other"]).optional(),
});

export async function POST (request: Request) {
   return publicRoute(async () => {
      const body = await readJson(request, schema);

      let apple: Awaited<ReturnType<typeof verifyAppleIdentityToken>>;
      try {
         apple = await verifyAppleIdentityToken(body.identityToken);
      } catch (err) {
         console.error("[mobile-api] Apple token rejected", err instanceof Error ? err.message : err);
         return fail("unauthorized", "Apple sign-in failed. Please try again.");
      }
      if (!apple) return fail("unauthorized", "Apple didn't share a verified email.");

      let user = await getUserByEmail(apple.email);
      if (!user) {
         // Same account set-up as Google sign-in (Stripe customer, score row), then marked as Apple.
         const created = await createUserAccountFromGoogleAuth({
            name: body.name || "Student", email: apple.email,
            studentType: body.studentType!, referralChannel: body.referralChannel!,
         });
         if (!created) return fail("server_error", "Apple sign-in failed. Please try again.");
         await db.update(usersTable).set({ oauth_provider: "apple" }).where(eq(usersTable.email, apple.email));
         user = await getUserByEmail(apple.email);
      }
      if (!user) return fail("server_error", "Apple sign-in failed. Please try again.");
      return ok(await authPayload(user as any));
   });
}
