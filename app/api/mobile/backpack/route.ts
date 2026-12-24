import { eq } from "drizzle-orm";
import { db } from "@/db";
import { notesTable, quizzesTable } from "@/db/schemas";
import { userSubjectsFromQn } from "@/utils/backpack";
import { fullSubjectBreakDown } from "@/utils/subjects";
import { lastStudyActivity, subjectInfo } from "@/lib/mobile/subjects";
import { NO_NOTE_CONTENT, noteSummaryColumns, quizSummaryColumns } from "@/lib/studyRows";
import { authed, ok } from "@/lib/mobile/http";

// Data for app/backpack (BackPack.tsx + BackpackSubject.tsx).
export async function GET () {
   return authed(async user => {
      const [quizzes, noteRows] = await Promise.all([
         db.select(quizSummaryColumns).from(quizzesTable).where(eq(quizzesTable.userid, user.userid!)),
         db.select(noteSummaryColumns).from(notesTable).where(eq(notesTable.userid, user.userid!)),
      ]) as unknown as [QuizT[], Omit<Note, "noteJson">[]];
      const notes = noteRows.map(note => ({ ...note, noteJson: NO_NOTE_CONTENT })) as Note[];

      const userSubjects = userSubjectsFromQn(quizzes, notes) as Record<string, unknown>;

      const subjects = Object.keys(userSubjects)
         .sort((a, b) => a.localeCompare(b))
         .map(name => {
            const bd = fullSubjectBreakDown(name);
            const info = subjectInfo(bd.subject, bd.subjectLevel);
            const activity = lastStudyActivity(`${bd.subjectLevel} ${bd.subject}`, quizzes, notes);
            return {
               name,
               subject: info.subject,
               subjectLevel: info.subjectLevel,
               subjectKey: info.subjectKey,
               isCustom: bd.subjectLevel === "",
               color: info.color,
               pastelColor: info.pastelColor,
               subjectPageUrl: info.subjectPageUrl,
               lastActivity: activity && { type: activity.type, percentage: activity.percentage, createdAt: activity.createdAt },
            };
         });

      return ok({ materialsCount: quizzes.length + notes.length, subjects });
   }, { subscriber: true });
}
