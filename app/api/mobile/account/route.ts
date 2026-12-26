import { eq } from "drizzle-orm";
import { z } from "zod";
import { changeUserName, deleteUserAccount } from "@/app/actions/user";
import { db } from "@/db";
import { studyStreaksTable } from "@/db/schemas";
import { revokeAppleAccess } from "@/lib/mobile/apple";
import { authed, fail, ok, readJson } from "@/lib/mobile/http";
import { userNameProblem } from "@/lib/userName";

export async function PATCH (request: Request) {
   return authed(async () => {
      const { name } = await readJson(request, z.object({ name: z.string() }));
      const problem = userNameProblem(name);
      if (problem) return fail("bad_request", problem);

      const saved = await changeUserName(name);
      if (!saved) return fail("server_error", "Couldn't change your name. Please try again.");
      return ok({ name: saved });
   });
}

export async function DELETE (request: Request) {
   return authed(async user => {
      // Only sent by accounts that use Sign in with Apple.
      const { appleAuthorizationCode } = await request.json().catch(() => ({})) as { appleAuthorizationCode?: unknown };

      const deleted = await deleteUserAccount();
      if (!deleted) return fail("server_error", "Couldn't delete your account. Please try again.");

      // The account is gone by now, so problems here are logged and not shown to the user.
      await db.delete(studyStreaksTable).where(eq(studyStreaksTable.userid, user.userid!))
         .catch(err => console.error("[mobile-api] streak not deleted", err));
      if (typeof appleAuthorizationCode === "string") {
         await revokeAppleAccess(appleAuthorizationCode).catch(err => console.error("[apple] revoke failed", err));
      }
      return ok({ ok: true });
   });
}
