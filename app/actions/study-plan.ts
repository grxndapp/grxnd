"use server"
import { getExamDate } from "@/components/Onboarding/getExamDate";
import { dalDbOperation, dalRequireAuth } from "@/dal/helpers";
import { db } from "@/db";
import { studyPlansTable, studySessionsTable } from "@/db/schemas";
import { StudyPlan } from "@/types/global2";
import { noteSourcesQn } from "@/utils/backpack";
import { buildDailySession } from "@/utils/buildStudySession";
import { buildFirstStudyPlan, isStudyDay } from "@/utils/studyPlan";
import { fullSubjectBreakDown, retrieveSubjectTopic } from "@/utils/subjects";
import { and, eq, isNull, lt } from "drizzle-orm";

type CreateStudyPlanParams = {
   answers: any;
   examDate?: Date | null;
}

export async function createStudyPlan ({ answers, examDate: rawExamDate }: CreateStudyPlanParams) {
   try {
      const scheduledExamDate = getExamDate(answers);
      const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/London", }).format(new Date());

      const examDate = rawExamDate ?? (
         (scheduledExamDate && scheduledExamDate > today)
            ? new Date(scheduledExamDate)
            : null
      );

      const result = await dalRequireAuth(user => 
         dalDbOperation(async () => {
            const planData = buildFirstStudyPlan({ userid: user.userid!, answers, examDate });
            console.log(planData)

            const [createdPlan] = await db
               .insert(studyPlansTable)
               .values(planData)
               .onConflictDoNothing({
                  target: [studyPlansTable.userid, studyPlansTable.subjectInformation, studyPlansTable.examDate],
               })
               .returning();

            if (createdPlan) return createdPlan;

            // A previous submission already created this user's plan for this subject.
            const [existingPlan] = await db.select().from(studyPlansTable)
               .where(and(
                  eq(studyPlansTable.userid, planData.userid),
                  eq(studyPlansTable.subjectInformation, planData.subjectInformation!),
                  planData.examDate
                     ? eq(studyPlansTable.examDate, planData.examDate)
                     : isNull(studyPlansTable.examDate),
               )).limit(1);

            if (!existingPlan) throw new Error("Could not retrieve the study plan. Please try again.");
            return existingPlan;
         })
      )
      console.log(result)
      return result.success ? result.data : false;
   } catch (err) {
      console.error(err);
      return false;
   }
}

export async function getTodaySessionForSubject(subjectInformation: string, today: string) {
   try {
      const result = await dalRequireAuth(user =>
         dalDbOperation(async () => {
            const [row] = await db
               .select({ session: studySessionsTable })
               .from(studyPlansTable)
               .innerJoin(
                  studySessionsTable,
                  eq(studySessionsTable.planId, studyPlansTable.planId),
               )
               .where(and(
                  eq(studyPlansTable.userid, user.userid!),
                  eq(studyPlansTable.subjectInformation, subjectInformation),
                  eq(studyPlansTable.active, true),
                  eq(studySessionsTable.day, today),
               ))
               .limit(1);
         
            return row?.session ?? null;
         })
      )

      return result.success ? result.data : null;
   } catch (err) {
      console.error(err);
      return null;
   }
}

type Event = {
   kind: "start"
} | {
   kind: "finish";
   score: number | null
};

type Inputs = Pick<Parameters<typeof buildDailySession>[0], "sources" | "subjectName" | "userSubjects" | "personality">;

type UserSubjects = Record<string, Record<string, number | null>[]>;

function loadInput(plan: StudyPlan, userSubjects: UserSubjects, notes: Note[]) {
   const normalise = (value: string) => value.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();

   const subjectName = plan.subjectInformation?.trim() ?? "";
   const subjectKey = normalise(subjectName);

   if (!subjectKey) return { subjectName, userSubjects, sources: [] };

   if (plan.subjectType === "default") {
      const { subjectLevel, subject } = fullSubjectBreakDown(subjectKey);
      const topics = retrieveSubjectTopic(subjectLevel, subject) ?? [];

      const sources = topics.map(topic => ({
         id: `${subjectKey}/${normalise(topic)}`,
         name: topic.trim(),
      }));

      return { subjectName, userSubjects, sources };
   }

   const sources = noteSourcesQn(notes, subjectKey).map(
      (note: { noteid: string; topic: string }) => ({
         id: note.noteid,
         name: note.topic,
      }),
   );

   return { subjectName, userSubjects, sources };
}

export async function getTodayStudyCards(userSubjects: any, notes: Note[]) {
   try {
      const format = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" });
		const today = format.format(new Date());
      const plansResult = await dalRequireAuth(user => 
         dalDbOperation(async () => {
            return await db
               .select().from(studyPlansTable)
               .where(and(
                  eq(studyPlansTable.userid, user.userid!),
                  eq(studyPlansTable.active, true)
               ));
         })
      )

      if (!plansResult.success) throw new Error("User could not validated");
      const plans = plansResult.data;
      const due = plans.filter(plan => isStudyDay(plan, today));
   
      const entries = await Promise.all(
         due.map(async plan => {
            const filter = and(
               eq(studySessionsTable.planId, plan.planId),
               eq(studySessionsTable.day, today)
            );
            const findSession = async () => (await db.select().from(studySessionsTable).where(filter).limit(1))[0];
            let session = await findSession();
   
            if (!session) {
               const inputs = loadInput(plan, userSubjects, notes);
               const history = await db
                  .select({
                     day: studySessionsTable.day,
                     tasks: studySessionsTable.tasks,
                  })
                  .from(studySessionsTable)
                  .where(and(
                     eq(studySessionsTable.planId, plan.planId),
                     lt(studySessionsTable.day, today),
                  ));

               const { tasks } = buildDailySession({
                  ...inputs,
                  plan,
                  today,
                  history: history.map(session => ({
                     ...session,
                     tasks: session.tasks.filter(task => task.type === "quiz"),
                  })),
               });
   
               if (tasks.length) {
                  const [inserted] = await db
                     .insert(studySessionsTable)
                     .values({ planId: plan.planId, day:today, tasks })
                     .onConflictDoNothing({
                        target: [ studySessionsTable.planId, studySessionsTable.day ]
                     })
                     .returning();
   
                  session = inserted ?? await findSession();
                  if (!session) throw Error("Today's study session could not be loaded");
               }
            }

            return [
               plan.planId,
               { session:session ?? null }
            ];
         }));
   
      return {
         plans, today,
         planSessions: Object.fromEntries(entries)
      };
   } catch (err: any) {
      console.error(err);
      return { error: err.message }
   }
}

type LoadInputs = (plan: StudyPlan) => Promise<Inputs>;
async function sessionForPlan (plan: StudyPlan, today: string, loadInputs: LoadInputs) {
   try {
      const where = and(
         eq(studySessionsTable.planId, plan.planId),
         eq(studySessionsTable.day, today)
      );
      
      const read = async () => {
         const res = await dalRequireAuth(user => 
            dalDbOperation(async () => {
               return (await db.select().from(studySessionsTable).where(where).limit(1))[0]
            })
         )
         return res.success ? res.data : null;
      };
      const existing = await read();
   
      if (existing) return existing;
      if (!isStudyDay(plan, today)) return null;
   
      const [inputs, rows] = await Promise.all([
         loadInputs(plan),
         db.select({ day: studySessionsTable.day, tasks: studySessionsTable.tasks })
            .from(studySessionsTable)
            .where(and(
               eq(studySessionsTable.planId, plan.planId),
               lt(studySessionsTable.day, today)
            ))
      ]);
   
      const history = rows.map(row => ({
         day: row.day,
         tasks: row.tasks.flatMap(t => t.type === "quiz" ? [{ ...t, type: "quiz" as const }] : []),
      }));
   
      const { tasks } = buildDailySession({ ...inputs, plan, today, history });
      if (!tasks.length) return null;
      
      const [created] = await db
         .insert(studySessionsTable).values({ planId: plan.planId, day: today, tasks })
         .onConflictDoNothing({ target: [studySessionsTable.planId, studySessionsTable.day] })
         .returning();
   
      const session = created ?? await read();
      if (!session) throw Error("Could not retrieve today's study session");
      
      return session;

   } catch (err) {
      console.error(err);
      return null;
   }
}

export async function getPlanPageData (planId: string, today: string, loadInputs: LoadInputs) {
   try {
      const res = await dalRequireAuth(user => 
         dalDbOperation(async () => {
            return await db.select()
               .from(studyPlansTable)
               .where(and(
                  eq(studyPlansTable.userid, user.userid!),
                  eq(studyPlansTable.planId, planId)
               ))
               .limit(1);
         })
      )
      if (!res.success) return null;
      if (res.data.length < 1) return null;

      const studyPlan = res.data[0];
      if (!studyPlan) return null;
      
      const session = await sessionForPlan(studyPlan, today, loadInputs);
      const tasks = session?.tasks ?? [];
      const completed = tasks.filter(task => task.done).length;
      const daysToExam = studyPlan.examDate === null 
         ? null
         : (Date.parse(studyPlan.examDate) - Date.parse(today)) / 86_400_000;

      return {
         studyPlan, session, daysToExam, isScheduledToday: isStudyDay(studyPlan, today),
         completed, total: tasks.length,
         progressScore: tasks.length ? Math.round(100 * completed / tasks.length) : null,
         nextTask: tasks.find(task => !task.done) ?? null,
         remainingMinutes: tasks.reduce((sum,t) => sum + (t.done ? 0 : t.minutes), 0),
      };
   } catch (err) {
      console.error(err);
      return null;
   }
}

export async function ensureTodayStudySession(plan: StudyPlan, today: string, loadInputs: LoadInputs) {
   const where = and(eq(studySessionsTable.planId, plan.planId), eq(studySessionsTable.day, today));
   const read = async () => {
      const result = await dalRequireAuth(user =>
         dalDbOperation(async () => {
            const res = await db.select().from(studySessionsTable).where(where).limit(1);
            return res.length > 0 ? res[0] : null;
         })
      )
      return result.success ? result.data : null;
   }

   const existing = await read();
   if (existing) return existing;
   if (!isStudyDay(plan, today)) return null;

   const [inputs, rows] = await Promise.all([
      loadInputs(plan),
      db.select({ day: studySessionsTable.day, tasks: studySessionsTable.tasks })
         .from(studySessionsTable)
         .where(and(eq(studySessionsTable.planId, plan.planId), lt(studySessionsTable.day, today))),
   ]);
   
   const history = rows.map(row => ({
      day: row.day,
      tasks: row.tasks.flatMap(t => t.type === "quiz" ? [{ ...t, type: "quiz" as const }] : []),
   }));
   
   const { tasks } = buildDailySession({ ...inputs, plan, today, history });
   if (!tasks.length) return null;
   
   const [created] = await db.insert(studySessionsTable).values({ planId: plan.planId, day: today, tasks })
      .onConflictDoNothing({ target: [studySessionsTable.planId, studySessionsTable.day] }).returning();
   
   const session = created ?? await read();
   if (!session) throw Error("Could not retrieve today's study session");
   
   return session;
}

export async function deactivateStudyPlan (planId: string, examDate: string): Promise<boolean> {
   try {
      const result = await dalRequireAuth(user => 
         dalDbOperation(async () => {
            const res = await db
               .update(studyPlansTable)
               .set({ active: false })
               .where(and(
                  eq(studyPlansTable.userid, user.userid!),
                  eq(studyPlansTable.planId, planId),
                  eq(studyPlansTable.examDate, examDate),
                  eq(studyPlansTable.active, true),
               ))
            
            return (res.rowCount === 1);
         })
      )

      return result.success ? result.data : false;
   } catch (err) {
      console.log(err);
      return false;
   }
}