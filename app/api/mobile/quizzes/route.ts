import { z } from "zod";
import { and, desc, eq, isNotNull } from "drizzle-orm";
import { db } from "@/db";
import { quizzesTable } from "@/db/schemas";
import { saveUserQuiz } from "@/app/actions/quiz";
import { titleCase } from "@/lib/str";
import { quizSummaryColumns } from "@/lib/studyRows";
import { authed, fail, ok, plain, query, readJson } from "@/lib/mobile/http";

// GET /quizzes?subject=Physics&level=Higher&saved=1
// level "" or omitted with subject = custom subject. saved=1 = only quizzes with questions stored.
// The questions themselves (quizJson) come from GET /quizzes/:quizId.
export async function GET (request: Request) {
   return authed(async user => {
      const params = query(request);
      const subject = params.get("subject");
      const level = params.get("level");
      const savedOnly = params.get("saved") === "1";

      const quizzes = await db.select(quizSummaryColumns).from(quizzesTable).where(and(
         eq(quizzesTable.userid, user.userid!),
         subject ? eq(quizzesTable.subject, titleCase(subject)) : undefined,
         level !== null ? eq(quizzesTable.subjectLevel, titleCase(level)) : undefined,
         savedOnly ? isNotNull(quizzesTable.quizJson) : undefined,
      )).orderBy(desc(quizzesTable.createdAt));

      return ok({ quizzes: plain(quizzes) });
   }, { subscriber: true });
}

const saveSchema = z.object({
   subjectLevel: z.string(),
   subject: z.string().min(1),
   subjectTopic: z.string(),
   score: z.number(),
   scorePercentage: z.number(),
   pointsGained: z.number().int().min(0).max(1000), // GUESS: cap to stop a client inflating the leaderboard
   quizJson: z.string(),
   noteid: z.string().optional(),
});

// Same as saveUserQuiz on the web: stores the quiz, adds points, updates the streak.
export async function POST (request: Request) {
   return authed(async () => {
      const body = await readJson(request, saveSchema);
      const quizId = await saveUserQuiz(body);
      if (!quizId) return fail("server_error", "Couldn't save your quiz. Please try again.");
      return ok({ quizId }, { status: 201 });
   });
}
