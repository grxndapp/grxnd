import { and, desc, eq, gte } from "drizzle-orm";
import { db } from "@/db";
import { studyPlanAdjustmentsTable, studyPlansTable, studySessionsTable } from "@/db/schemas";
import { loadStudyMaterials, londonToday, planTopics } from "@/lib/studyTopics";
import { createSessions } from "@/lib/todayStudyCards";
import { StudyPlan, StudySession } from "@/types/global2";
import { PlanTopic } from "@/utils/buildStudySession";
import { planEncouragement } from "@/utils/encouragement";
import { addDays, calculateTopicPriority, daysBetween, passMarkFor, sessionProgress, sessionsInARow } from "@/utils/studyEngine";
import { isStudyDay } from "@/utils/studyPlan";

/**
 * A study plan and today's session, for the plan page on the web and in the app. Null when the user
 * doesn't have this plan. Server only, NOT "use server", because it trusts the userid it's given.
 */
export async function loadPlanPage (userid: string, planId: string) {
   const today = londonToday();
   const [[plan], sessions, materials] = await Promise.all([
      db.select().from(studyPlansTable)
         .where(and(eq(studyPlansTable.userid, userid), eq(studyPlansTable.planId, planId))).limit(1),
      db.select().from(studySessionsTable)
         .where(and(eq(studySessionsTable.planId, planId), gte(studySessionsTable.day, addDays(today, -90))))
         .orderBy(desc(studySessionsTable.day)),
      loadStudyMaterials(userid),
   ]);
   if (!plan) return null;

   // The first visit on a study day builds the session, in the same way as Home. On other days there is
   // only one to show if it was started before the study days were changed.
   const session = sessions.find(session => session.day === today) ?? null;
   const todaySession = isStudyDay(plan, today)
      ? session ?? (await createSessions(userid, [plan], today, materials).catch(err => {
         console.error("Could not build today's session for plan", plan.planId, err);
         return [];
      }))[0] ?? null
      : session && session.status !== "pending" ? session : null;

   const topics = planTopics(plan, materials, sessions);
   return {
      plan,
      overview: {
         ...planOverview(plan, todaySession, today),
         passMark: passMarkFor(plan.targetGrade),
         encouragement: planEncouragement({
            subject: plan.subjectInformation ?? "", targetGrade: plan.targetGrade, topics, today,
            daysToExam: plan.examDate ? daysBetween(today, plan.examDate) : null,
            sessionsInARow: sessionsInARow(plan, sessions, today),
         }),
         /** What the plan changed about today by itself. */
         changes: todaySession ? await loadChanges(plan.planId, today) : [],
         topics: topicList(topics, passMarkFor(plan.targetGrade), today),
      },
   };
}

export type PlanOverview = NonNullable<Awaited<ReturnType<typeof loadPlanPage>>>["overview"];

async function loadChanges (planId: string, today: string) {
   try {
      return await db.select({ kind: studyPlanAdjustmentsTable.kind, message: studyPlanAdjustmentsTable.message })
         .from(studyPlanAdjustmentsTable)
         .where(and(eq(studyPlanAdjustmentsTable.planId, planId), eq(studyPlanAdjustmentsTable.day, today)));
   } catch (err) {
      console.error("Could not load the plan's changes", err);
      return [];
   }
}

/** Every topic with its score, the ones that need work first and the ones not started last. */
function topicList (topics: PlanTopic[], passMark: number, today: string) {
   const order = (topic: PlanTopic) => topic.progress.mastery === null ? -1 : calculateTopicPriority(topic.progress, today);
   return [...topics].sort((a, b) => order(b) - order(a)).map(({ id, name, progress }) => ({
      id, name, mastery: progress.mastery, status: progress.status, onTarget: progress.mastery !== null && progress.mastery >= passMark, lasting: progress.lasting,
   }));
}

/** The numbers the plan page shows. */
function planOverview (studyPlan: StudyPlan, session: StudySession | null, today: string) {
   const tasks = session?.tasks ?? [];
   const { completed, total, open } = sessionProgress(tasks);
   return {
      studyPlan, session,
      daysToExam: studyPlan.examDate === null ? null : daysBetween(today, studyPlan.examDate),
      isScheduledToday: isStudyDay(studyPlan, today),
      completed, total,
      progressScore: total ? Math.round(100 * completed / total) : null,
      nextTask: open[0] ?? null,
      remainingMinutes: open.reduce((sum, task) => sum + task.minutes, 0),
   };
}
