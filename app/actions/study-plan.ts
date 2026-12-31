"use server"
import { getExamDate } from "@/components/Onboarding/getExamDate";
import { dalDbOperation, dalRequireAuth } from "@/dal/helpers";
import { db } from "@/db";
import { studyPlanAdjustmentsTable, studyPlansTable, studySessionsTable } from "@/db/schemas";
import { StudyPlan } from "@/types/global2";
import { buildFirstStudyPlan, cleanSchedule, StudySchedule } from "@/utils/studyPlan";
import { studyPagesChanged } from "@/lib/studyPagesChanged";
import { getToday } from "@/utils/date";
import { and, eq, inArray, isNull, or } from "drizzle-orm";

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

            // The table's unique rule doesn't count plans without an exam date as the same plan, so check here.
            if (!planData.examDate) {
               const [samePlan] = await db.select().from(studyPlansTable)
                  .where(and(
                     eq(studyPlansTable.userid, planData.userid),
                     eq(studyPlansTable.subjectInformation, planData.subjectInformation!),
                     isNull(studyPlansTable.examDate),
                     eq(studyPlansTable.active, true),
                  )).limit(1);
               if (samePlan) return await withNewAnswers(user.userid!, samePlan, planData);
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
            return await withNewAnswers(user.userid!, existingPlan, planData);
         })
      )
      // This also reloads the page on screen, and /onboarding sends anyone who is onboarded to Home,
      // so there they would miss the welcome, the 300 points and the first word.
      if (result.success && !duringOnboarding) studyPagesChanged();
      return result.success ? result.data : false;
   } catch (err) {
      console.error(err);
      return false;
   }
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

/** Saves a new schedule on a plan and its copies, and clears what today's plan was based on. False if nothing changed. */
async function saveSchedule (userid: string, plan: Pick<StudyPlan, "planId" | "subjectInformation" | "examDate" | "days">, schedule: StudySchedule) {
   const today = getToday();
   const where = planAndCopies(userid, plan.planId, { subject: plan.subjectInformation, examDate: plan.examDate });
   const planIds = db.select({ id: studyPlansTable.planId }).from(studyPlansTable).where(where);
   const sameDays = [...plan.days].sort().join() === [...schedule.days].sort().join();

   const [updated] = await db.batch([
      // Days that weren't study days until now can't have been missed.
      db.update(studyPlansTable).set({ ...schedule, ...(sameDays ? {} : { reconcileFrom: today }) }).where(where),
      // Home and the plan page make it again with the new length, if today is still a study day.
      db.delete(studySessionsTable).where(and(
         inArray(studySessionsTable.planId, planIds),
         eq(studySessionsTable.day, today),
         eq(studySessionsTable.status, "pending"),
      )),
      // "There's more to cover than your plan has time for" was about the old schedule.
      db.delete(studyPlanAdjustmentsTable).where(and(
         inArray(studyPlanAdjustmentsTable.planId, planIds),
         eq(studyPlanAdjustmentsTable.day, today),
         eq(studyPlanAdjustmentsTable.kind, "more_time"),
      )),
   ]);
   return (updated.rowCount ?? 0) > 0;
}

/** They already have this plan, so it takes on the days, length and grade they've just chosen instead of ignoring them. */
async function withNewAnswers (userid: string, plan: StudyPlan, chosen: { days: number[]; minutes: number; targetGrade?: string | null }): Promise<StudyPlan> {
   const schedule = cleanSchedule({ days: chosen.days, minutes: chosen.minutes, targetGrade: chosen.targetGrade ?? undefined });
   if (!schedule) return plan;
   const same = plan.minutes === schedule.minutes && (!schedule.targetGrade || plan.targetGrade === schedule.targetGrade)
      && [...plan.days].sort().join() === schedule.days.join();
   if (same) return plan;
   await saveSchedule(userid, plan, schedule);
   return { ...plan, ...schedule };
}

/**
 * Changes which days a plan is studied on, how long for, and the target grade if one is sent. Copies of the plan change too, so an old
 * one can't keep showing on the old days. Today's session is made again, unless it has been started.
 */
export async function updateStudySchedule (planId: string, newSchedule: StudySchedule): Promise<StudySchedule | false> {
   try {
      const schedule = cleanSchedule(newSchedule);
      if (!schedule) return false;

      const result = await dalRequireAuth(user =>
         dalDbOperation(async () => {
            const [plan] = await db
               .select()
               .from(studyPlansTable)
               .where(and(
                  eq(studyPlansTable.userid, user.userid!),
                  eq(studyPlansTable.planId, planId),
               ))
               .limit(1);
            return plan ? await saveSchedule(user.userid!, plan, schedule) : false;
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
