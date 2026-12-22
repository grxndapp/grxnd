import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { quizzesTable } from "@/db/schemas";
import { authed, fail, ok, plain } from "@/lib/mobile/http";

export async function GET (_request: Request, { params }: { params: Promise<{ quizId: string }> }) {
   return authed(async user => {
      const { quizId } = await params;
      const [quiz] = await db.select().from(quizzesTable)
         .where(and(eq(quizzesTable.userid, user.userid!), eq(quizzesTable.quizId, quizId))).limit(1);
      if (!quiz) return fail("not_found", "Quiz not found.");
      return ok({ quiz: plain(quiz) });
   }, { subscriber: true });
}
