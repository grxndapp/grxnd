import { z } from "zod";
import { createUserAccount, getUserByEmail } from "@/app/actions/user";
import { authPayload } from "@/lib/mobile/users";
import { fail, ok, publicRoute, readJson } from "@/lib/mobile/http";

const schema = z.object({
   name: z.string().trim().min(1),
   email: z.email().trim(),
   password: z.string().min(8, "Password must be at least 8 characters"), // same rule as the web form
   studentType: z.enum(["high-school", "uni"]),
   referralChannel: z.enum(["tiktok", "instagram", "google", "chatgpt", "friends", "other"]),
});

export async function POST (request: Request) {
   return publicRoute(async () => {
      const body = await readJson(request, schema);
      const email = body.email.toLowerCase();

      const created = await createUserAccount({ ...body, email, onboarded: false });
      if (created === "google-auth") return fail("google_account", "This email uses Google sign-in. Continue with Google instead.");
      if (!created) return fail("conflict", "We couldn't create that account. The email may already be registered.");

      const user = await getUserByEmail(email);
      if (!user) return fail("server_error", "Account created, but sign-in failed. Please sign in.");
      return ok(await authPayload(user as any), { status: 201 });
   });
}
