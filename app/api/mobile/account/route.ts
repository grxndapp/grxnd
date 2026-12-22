import { eq } from "drizzle-orm";
import { deleteUserAccount } from "@/app/actions/user";
import { db } from "@/db";
import { studyStreaksTable } from "@/db/schemas";
import { revokeAppleAccess } from "@/lib/mobile/apple";
import { authed, fail, ok } from "@/lib/mobile/http";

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
