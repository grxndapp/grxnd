import { z } from "zod";
import { sendUserForgotPasswordEmail } from "@/app/actions/user";
import { ok, publicRoute, readJson } from "@/lib/mobile/http";

// Sends the same reset email as the website; the link opens the web reset page.
export async function POST (request: Request) {
   return publicRoute(async () => {
      const { email } = await readJson(request, z.object({ email: z.email().trim() }));
      const sent = await sendUserForgotPasswordEmail(email.toLowerCase());
      return ok({ sent });
   });
}
