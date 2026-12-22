import { z } from "zod";
import { changeUserPassword } from "@/app/actions/user";
import { authed, fail, ok, readJson } from "@/lib/mobile/http";

export async function POST (request: Request) {
   return authed(async () => {
      const { password } = await readJson(request, z.object({ password: z.string().min(8, "Password must be at least 8 characters") }));
      const changed = await changeUserPassword(password);
      if (!changed) return fail("server_error", "Couldn't change your password. Please try again.");
      return ok({ ok: true });
   });
}
