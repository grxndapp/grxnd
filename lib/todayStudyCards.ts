import { and, desc, eq, gte, inArray, lt } from "drizzle-orm";
import { db } from "@/db";
import { studyPlanAdjustmentsTable, studyPlansTable, studySessionsTable, userOnboardingTable } from "@/db/schemas";
import { StudyPlan, StudySession } from "@/types/global2";
import { londonToday, loadStudyMaterials, planTopics, StudyMaterials } from "@/lib/studyTopics";
import { generateStudySession, PlanTopic } from "@/utils/buildStudySession";
import { addDays, calculateExamReadiness, reconcileStudyPlan } from "@/utils/studyEngine";
import { formatDuration } from "@/utils/date";
import { isStudyDay, MAX_SESSION_MINUTES } from "@/utils/studyPlan";

// Server only, and deliberately not a "use server" file: it trusts the userid it is given,
// so it must only be called with the signed-in user's own id.

export type TodayStudyCards = {
   plans: StudyPlan[];
   today: string;
   /** Only plans that are due today have an entry. */
   planSessions: Record<string, { session: StudySession | null }>;
};

/**
 * The user's active study plans with today's session for each.
 * Usually one query. The first visit of a study day also builds that day's sessions.
 */
export async function getTodayStudyCards (userid: string): Promise<TodayStudyCards> {
   const today = londonToday();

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

type NewAdjustment = typeof studyPlanAdjustmentsTable.$inferInsert;

/** How far back sessions are looked at. */
const HISTORY_DAYS = 90;

/** Builds and saves today's session for each of these plans, which must all belong to the user. */
export async function createSessions (userid: string, plans: StudyPlan[], today: string, loaded?: StudyMaterials): Promise<StudySession[]> {
   const planIds = plans.map(plan => plan.planId);

   const [materials, history, [onboarding]] = await Promise.all([
      loaded ?? loadStudyMaterials(userid),
      db.select().from(studySessionsTable).where(and(
         inArray(studySessionsTable.planId, planIds),
         lt(studySessionsTable.day, today),
         gte(studySessionsTable.day, addDays(today, -HISTORY_DAYS)),
      )).orderBy(desc(studySessionsTable.day)),
      db.select({ confidence: userOnboardingTable.confidence, studyBlocker: userOnboardingTable.studyBlocker })
         .from(userOnboardingTable).where(eq(userOnboardingTable.userid, userid)).limit(1),
   ]);

   const adjustments: NewAdjustment[] = [];
   const values = plans.flatMap(plan => {
      try {
         const sessions = history.filter(session => session.planId === plan.planId);
         const topics = planTopics(plan, materials, sessions);
         const tasks = generateStudySession({
            plan: { ...plan, blocker: plan.blocker ?? onboarding?.studyBlocker ?? null },
            today, topics, confidence: onboarding?.confidence,
         });
         if (!tasks.length) return [];
         adjustments.push(...explainChanges(plan, sessions, topics, tasks, today));
         return [{ planId: plan.planId, day: today, tasks }];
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
   if (created.length) await closePastSessions(created.map(session => session.planId), today, adjustments);
   if (created.length === values.length) return created;

   // Another request made some of them at the same moment, so read back what was saved.
   return db.select().from(studySessionsTable).where(and(
      inArray(studySessionsTable.planId, values.map(value => value.planId)),
      eq(studySessionsTable.day, today),
   ));
}

const dayName = new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: "UTC" });

/** What's different about today's session and why, in the student's words. */
function explainChanges (plan: StudyPlan, sessions: StudySession[], topics: PlanTopic[], tasks: StudyTask[], today: string): NewAdjustment[] {
   const changes: NewAdjustment[] = [];
   const change = (kind: NewAdjustment["kind"], message: string) => changes.push({ planId: plan.planId, day: today, kind, message });

   const missed = reconcileStudyPlan(plan, sessions, today);
   if (missed.length) {
      const when = missed.length > 1 ? "a few sessions"
         : Date.parse(today) - Date.parse(missed[0]) < 7 * 86_400_000 ? `${dayName.format(new Date(missed[0]))}'s session` : "a session";
      change("missed", `You missed ${when}, and that's okay. We've fitted what matters most into today, without making it any longer.`);
   }

   const struggling = topics.find(topic => topic.progress.fails >= 2 && tasks.some(task => task.source.id === topic.id));
   if (struggling) change("recovery", `${struggling.name} has been tricky, so today comes at it a different way.`);

   // The student decides whether to change their schedule, so this only comes up once a month.
   const { enoughTime, minutesPerSession } = calculateExamReadiness(topics.map(topic => topic.progress), plan, today);
   const saidThisMonth = sessions.some(session => session.day.slice(0, 7) === today.slice(0, 7) && session.tasks.some(task => task.purpose));
   if (!enoughTime && !saidThisMonth) {
      change("more_time", minutesPerSession && minutesPerSession <= MAX_SESSION_MINUTES
         ? `There's more to cover than your plan has time for. About ${formatDuration(minutesPerSession)} a session would get you through every topic before your exam.`
         : "There's more to cover than your plan has time for, so we're starting with what will help you most. Adding a study day would help too.");
   }
   return changes;
}

/** Notes how earlier sessions ended, and what today's changes were. The session is already saved, so this never stops it showing. */
async function closePastSessions (planIds: string[], today: string, adjustments: NewAdjustment[]) {
   const past = (status: "pending" | "in_progress") => and(
      inArray(studySessionsTable.planId, planIds), lt(studySessionsTable.day, today), eq(studySessionsTable.status, status),
   );
   try {
      await db.batch([
         db.update(studySessionsTable).set({ status: "missed" }).where(past("pending")),
         db.update(studySessionsTable).set({ status: "partial" }).where(past("in_progress")),
         // Missed days are only mentioned once.
         db.update(studyPlansTable).set({ reconcileFrom: today }).where(inArray(studyPlansTable.planId, planIds)),
      ]);
      const mine = adjustments.filter(adjustment => planIds.includes(adjustment.planId));
      if (mine.length) await db.insert(studyPlanAdjustmentsTable).values(mine).onConflictDoNothing();
   } catch (err) {
      console.error("Could not close earlier study sessions", err);
   }
}
