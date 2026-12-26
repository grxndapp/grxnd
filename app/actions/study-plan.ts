"use server"
import { getExamDate } from "@/components/Onboarding/getExamDate";
import { dalDbOperation, dalRequireAuth } from "@/dal/helpers";
import { db } from "@/db";
import { studyPlansTable, studySessionsTable } from "@/db/schemas";
import { StudyPlan } from "@/types/global2";
import { buildDailySession } from "@/utils/buildStudySession";
import { buildFirstStudyPlan, cleanSchedule, isStudyDay, StudySchedule } from "@/utils/studyPlan";
import { studyPagesChanged } from "@/lib/studyPagesChanged";
import { getToday } from "@/utils/date";
import { and, eq, inArray, isNull, lt, or } from "drizzle-orm";

type CreateStudyPlanParams = {
   answers: any;
   examDate?: Date | null;
   /** Set while they are still in onboarding, so this doesn't reload the page they are on. */
   duringOnboarding?: boolean;
}

export async function createStudyPlan ({ answers, examDate: rawExamDate, duringOnboarding }: CreateStudyPlanParams) {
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

            // The table's unique rule doesn't count plans without an exam date as the same plan, so check here.
            if (!planData.examDate) {
               const [samePlan] = await db.select().from(studyPlansTable)
                  .where(and(
                     eq(studyPlansTable.userid, planData.userid),
                     eq(studyPlansTable.subjectInformation, planData.subjectInformation!),
                     isNull(studyPlansTable.examDate),
                     eq(studyPlansTable.active, true),
                  )).limit(1);
               if (samePlan) return samePlan;
            }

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
      // This also reloads the page on screen, and /onboarding sends anyone who is onboarded to Home,
      // so there they would miss the welcome, the 300 points and the first word.
      if (result.success && !duringOnboarding) studyPagesChanged();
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

/** One of the user's own plans, and any copies of it (same subject and exam date). */
function planAndCopies (userid: string, planId: string, plan: { subject: string | null; examDate: string | null }) {
   return and(
      eq(studyPlansTable.userid, userid),
      or(
         eq(studyPlansTable.planId, planId),
         plan.subject ? and(
            eq(studyPlansTable.subjectInformation, plan.subject),
            plan.examDate ? eq(studyPlansTable.examDate, plan.examDate) : isNull(studyPlansTable.examDate),
         ) : undefined,
      ),
   );
}

/**
 * Changes which days a plan is studied on and how long for. Copies of the plan change too, so an old
 * one can't keep showing on the old days. Today's session is made again, unless it has been started.
 */
export async function updateStudySchedule (planId: string, newSchedule: StudySchedule): Promise<StudySchedule | false> {
   try {
      const schedule = cleanSchedule(newSchedule);
      if (!schedule) return false;

      const result = await dalRequireAuth(user =>
         dalDbOperation(async () => {
            const [plan] = await db
               .select({ subject: studyPlansTable.subjectInformation, examDate: studyPlansTable.examDate })
               .from(studyPlansTable)
               .where(and(
                  eq(studyPlansTable.userid, user.userid!),
                  eq(studyPlansTable.planId, planId),
               ))
               .limit(1);
            if (!plan) return false;

            const where = planAndCopies(user.userid!, planId, plan);
            const [updated] = await db.batch([
               db.update(studyPlansTable).set(schedule).where(where),
               // Home and the plan page make it again with the new length, if today is still a study day.
               db.delete(studySessionsTable).where(and(
                  inArray(studySessionsTable.planId, db.select({ id: studyPlansTable.planId }).from(studyPlansTable).where(where)),
                  eq(studySessionsTable.day, getToday()),
                  eq(studySessionsTable.status, "pending"),
               )),
            ]);
            return (updated.rowCount ?? 0) > 0;
         })
      );
      if (!result.success || !result.data) return false;

      studyPagesChanged();
      return schedule;
   } catch (err) {
      console.error(err);
      return false;
   }
}

/**
 * Deletes one of the user's own plans, with any copies of it (same subject and exam date).
 * Their study sessions go with them (onDelete: cascade).
 */
export async function deleteStudyPlan (planId: string): Promise<boolean> {
   try {
      const result = await dalRequireAuth(user => 
         dalDbOperation(async () => {
            const [plan] = await db
               .select({ subject: studyPlansTable.subjectInformation, examDate: studyPlansTable.examDate })
               .from(studyPlansTable)
               .where(and(
                  eq(studyPlansTable.userid, user.userid!),
                  eq(studyPlansTable.planId, planId),
               ))
               .limit(1);
            if (!plan) return false;

            const res = await db
               .delete(studyPlansTable)
               .where(planAndCopies(user.userid!, planId, plan))

            return (res.rowCount ?? 0) > 0;
         })
      )

      return result.success ? result.data : false;
   } catch (err) {
      console.error(err);
      return false;
   }
}
