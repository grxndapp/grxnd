import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { studyPlansTable, studySessionsTable } from "@/db/schemas";
import { createSessions } from "@/lib/todayStudyCards";
import { StudyPlan, StudySession } from "@/types/global2";
import { isStudyDay } from "@/utils/studyPlan";

const londonToday = () => new Intl.DateTimeFormat("sv-SE", {
   timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit",
}).format(new Date());

/**
 * A study plan and today's session, for the plan page on the web and in the app. Null when the user
 * doesn't have this plan. Server only, NOT "use server", because it trusts the userid it's given.
 */
export async function loadPlanPage (userid: string, planId: string) {
   const today = londonToday();
   const [[plan], [session]] = await Promise.all([
      db.select().from(studyPlansTable)
         .where(and(eq(studyPlansTable.userid, userid), eq(studyPlansTable.planId, planId))).limit(1),
      db.select().from(studySessionsTable)
         .where(and(eq(studySessionsTable.planId, planId), eq(studySessionsTable.day, today))).limit(1),
   ]);
   if (!plan) return null;

   // The first visit on a study day builds the session, in the same way as Home. On other days there is
   // only one to show if it was started before the study days were changed.
   const todaySession = isStudyDay(plan, today)
      ? session ?? await buildSession(userid, plan, today)
      : session && session.status !== "pending" ? session : null;

   return { plan, overview: planOverview(plan, todaySession, today) };
}

async function buildSession (userid: string, plan: StudyPlan, today: string) {
   try {
      return (await createSessions(userid, [plan], today))[0] ?? null;
   } catch (err) {
      console.error("Could not build today's session for plan", plan.planId, err);
      return null;
   }
}

/** The numbers the plan page shows. */
function planOverview (studyPlan: StudyPlan, session: StudySession | null, today: string) {
   const tasks = session?.tasks ?? [];
   const completed = tasks.filter(task => task.done).length;
   return {
      studyPlan, session,
      daysToExam: studyPlan.examDate === null ? null : (Date.parse(studyPlan.examDate) - Date.parse(today)) / 86_400_000,
      isScheduledToday: isStudyDay(studyPlan, today),
      completed, total: tasks.length,
      progressScore: tasks.length ? Math.round(100 * completed / tasks.length) : null,
      nextTask: tasks.find(task => !task.done) ?? null,
      remainingMinutes: tasks.reduce((sum, task) => sum + (task.done ? 0 : task.minutes), 0),
   };
}
