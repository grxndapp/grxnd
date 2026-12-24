import { and, desc, eq, inArray, lt } from "drizzle-orm";
import { db } from "@/db";
import { notesTable, quizzesTable, studyPlansTable, studySessionsTable } from "@/db/schemas";
import { StudyPlan, StudySession } from "@/types/global2";
import { noteSourcesQn, userSubjectsFromQn } from "@/utils/backpack";
import { buildDailySession, UserSubjects } from "@/utils/buildStudySession";
import { isStudyDay } from "@/utils/studyPlan";
import { fullSubjectBreakDown, retrieveSubjectTopic } from "@/utils/subjects";

// Server only, and deliberately not a "use server" file: it trusts the userid it is given,
// so it must only be called with the signed-in user's own id.

export type TodayStudyCards = {
   plans: StudyPlan[];
   today: string;
   /** Only plans that are due today have an entry. */
   planSessions: Record<string, { session: StudySession | null }>;
};

const londonDate = new Intl.DateTimeFormat("sv-SE", {
   timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit",
});

/**
 * The user's active study plans with today's session for each.
 * Usually one query. The first visit of a study day also builds that day's sessions.
 */
export async function getTodayStudyCards (userid: string): Promise<TodayStudyCards> {
   const today = londonDate.format(new Date());

   // One row per plan, because a plan has at most one session a day.
   const rows = await db
      .select({ plan: studyPlansTable, session: studySessionsTable })
      .from(studyPlansTable)
      .leftJoin(studySessionsTable, and(
         eq(studySessionsTable.planId, studyPlansTable.planId),
         eq(studySessionsTable.day, today),
      ))
      .where(and(
         eq(studyPlansTable.userid, userid),
         eq(studyPlansTable.active, true),
      ));

   const due = rows.filter(row => isStudyDay(row.plan, today));
   const planSessions: TodayStudyCards["planSessions"] = Object.fromEntries(
      due.map(row => [row.plan.planId, { session: row.session }])
   );

   const missing = due.filter(row => !row.session).map(row => row.plan);
   if (missing.length) {
      for (const session of await createSessions(userid, missing, today)) {
         planSessions[session.planId] = { session };
      }
   }

   return { plans: rows.map(row => row.plan), today, planSessions };
}

/** Builds and saves today's session for each of these plans, which must all belong to the user. */
export async function createSessions (userid: string, plans: StudyPlan[], today: string): Promise<StudySession[]> {
   const planIds = plans.map(plan => plan.planId);

   // Quizzes and notes are only needed here, and without the quiz questions, which are large.
   const [quizzes, notes, history] = await Promise.all([
      db.select({
            subject: quizzesTable.subject, subjectLevel: quizzesTable.subjectLevel,
            topic: quizzesTable.topic, scorePercentage: quizzesTable.scorePercentage,
         })
         .from(quizzesTable).where(eq(quizzesTable.userid, userid)).orderBy(desc(quizzesTable.createdAt)),
      db.select({
            noteid: notesTable.noteid, folderCodeName: notesTable.folderCodeName, noteJson: notesTable.noteJson,
         })
         .from(notesTable).where(eq(notesTable.userid, userid)).orderBy(desc(notesTable.createdAt)),
      db.select({ planId: studySessionsTable.planId, day: studySessionsTable.day, tasks: studySessionsTable.tasks })
         .from(studySessionsTable)
         .where(and(inArray(studySessionsTable.planId, planIds), lt(studySessionsTable.day, today))),
   ]) as unknown as [QuizT[], Note[], Pick<StudySession, "planId" | "day" | "tasks">[]];

   const userSubjects: UserSubjects = userSubjectsFromQn(quizzes, notes);

   const values = plans.flatMap(plan => {
      try {
         const { tasks } = buildDailySession({
            plan, today, userSubjects,
            ...planSources(plan, notes),
            history: history
               .filter(session => session.planId === plan.planId)
               .map(session => ({
                  day: session.day,
                  tasks: session.tasks.filter(task => task.type === "quiz"),
               })),
         });
         return tasks.length ? [{ planId: plan.planId, day: today, tasks }] : [];
      } catch (err) {
         // One bad plan shouldn't stop the others from showing.
         console.error("Could not build today's session for plan", plan.planId, err);
         return [];
      }
   });
   if (!values.length) return [];

   const created = await db
      .insert(studySessionsTable).values(values)
      .onConflictDoNothing({ target: [studySessionsTable.planId, studySessionsTable.day] })
      .returning();
   if (created.length === values.length) return created;

   // Another request made some of them at the same moment, so read back what was saved.
   return db.select().from(studySessionsTable).where(and(
      inArray(studySessionsTable.planId, values.map(value => value.planId)),
      eq(studySessionsTable.day, today),
   ));
}

function planSources (plan: StudyPlan, notes: Note[]) {
   const normalise = (value: string) => value.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();

   const subjectName = plan.subjectInformation?.trim() ?? "";
   const subjectKey = normalise(subjectName);
   if (!subjectKey) return { subjectName, sources: [] };

   if (plan.subjectType === "default") {
      const { subjectLevel, subject } = fullSubjectBreakDown(subjectKey);
      const topics = retrieveSubjectTopic(subjectLevel, subject) ?? [];
      return {
         subjectName,
         sources: topics.map(topic => ({ id: `${subjectKey}/${normalise(topic)}`, name: topic.trim() })),
      };
   }

   return {
      subjectName,
      sources: noteSourcesQn(notes, subjectKey).map(
         (note: { noteid: string; topic: string }) => ({ id: note.noteid, name: note.topic }),
      ),
   };
}
