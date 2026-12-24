import { and, desc, eq, or } from "drizzle-orm";
import { db } from "@/db";
import { notesTable, quizzesTable } from "@/db/schemas";
import { subjectFromParams } from "@/lib/mobile/subjectParams";
import { subjectInfo } from "@/lib/mobile/subjects";
import { noteSummaryColumns, quizSummaryColumns } from "@/lib/studyRows";
import { authed, fail, ok, plain } from "@/lib/mobile/http";

// Same data as app/subject/[level]/[subjectName]/page.tsx, with the same URL segments:
// Quizzes and notes come without their content (quizJson, noteJson).
// GET /subjects/higher/physics, GET /subjects/none/history
export async function GET (_request: Request, { params }: { params: Promise<{ level: string; subject: string }> }) {
   return authed(async user => {
      const { level, subject: slug } = await params;
      const { subject, subjectLevel, folderCodeName } = subjectFromParams(level, slug);

      const [quizzes, recentNotes] = await Promise.all([
         db.select(quizSummaryColumns).from(quizzesTable).where(and(
            eq(quizzesTable.userid, user.userid!),
            or(
               and(eq(quizzesTable.subject, subject), eq(quizzesTable.subjectLevel, subjectLevel)),
               and(eq(quizzesTable.subject, subject), eq(quizzesTable.subjectLevel, "")),
            ),
         )),
         db.select(noteSummaryColumns).from(notesTable)
            .where(and(eq(notesTable.userid, user.userid!), eq(notesTable.folderCodeName, folderCodeName)))
            .orderBy(desc(notesTable.createdAt)).limit(3),
      ]);

      if (quizzes.length + recentNotes.length === 0) return fail("not_found", "Subject not found.");

      return ok(plain({
         subject: subjectInfo(slug.replaceAll("-", " "), subjectLevel),
         quizzes,
         notes: recentNotes,
      }));
   }, { subscriber: true });
}
