import { z } from "zod";
import { checkForNoExistingUser, getUserByEmail } from "@/app/actions/user";
import { ok, publicRoute, readJson } from "@/lib/mobile/http";

// Same check the web sign-in form does before showing "create account" or "password".
export async function POST (request: Request) {
   return publicRoute(async () => {
      const { email } = await readJson(request, z.object({ email: z.email() }));
      const result = await checkForNoExistingUser(email.trim());
      if (result === "google-auth") return ok({ status: "google" });
      if (result) return ok({ status: "new" });

      const user = await getUserByEmail(email.trim().toLowerCase());
      return ok({ status: user?.oauth_provider === "apple" ? "apple" : "existing" });
   });
}
