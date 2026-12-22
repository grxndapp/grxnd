import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { grxndTutorUsageTable } from "@/db/schemas";
import { authed, fail, ok, plain } from "@/lib/mobile/http";

export async function GET (_request: Request, { params }: { params: Promise<{ usageId: string }> }) {
   return authed(async user => {
      const { usageId } = await params;
      const [usage] = await db.select().from(grxndTutorUsageTable).where(and(
         eq(grxndTutorUsageTable.userid, user.userid!),
         eq(grxndTutorUsageTable.tutorUsageId, usageId),
      )).limit(1);
      if (!usage) return fail("not_found", "Not found.");
      return ok({ usage: plain(usage) });
   });
}
