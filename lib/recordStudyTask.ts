import { and, asc, desc, eq, exists, gt, gte, isNull, lte, or } from "drizzle-orm";
import { db } from "@/db";
import { flashcardsTable, notesTable, studyPlansTable, studySessionsTable, studyTaskAttemptsTable } from "@/db/schemas";
import { StudyPlan, StudySession } from "@/types/global2";
import { findQuiz, loadStudyMaterials, londonToday, planTopics, toLondonDay } from "@/lib/studyTopics";
import { nextStudyDay } from "@/utils/buildStudySession";
import { Encouragement, EncouragementInput, quizEncouragement } from "@/utils/encouragement";
import {
   addDays, applyToTasks, daysBetween, evaluateTaskAttempt, passMarkFor, sessionProgress, sessionsInARow, topicKey,
} from "@/utils/studyEngine";

// Server only, NOT "use server": it trusts the userid it is given. The browser and the app go through
// trackPlanActivity, which finds the signed-in user first.

export type StudyTaskEvent = { kind: "start" } | { kind: "finish"; score: number | null } | { kind: "skip" };

export type TrackPlanActivityProps = {
   subjectInformation: string;
   planId?: string;
   day: string;
   sourceId: string;
   type: StudyTask["type"];
   resourceId: string | null;
   event: StudyTaskEvent;
   sessionId?: string;
   taskId?: string;
};

/** How a quiz or fill in the blanks went, for the results screen. */
export type StudyTaskOutcome = {
   planId: string;
   score: number;
   needed: number;
   passed: boolean;
   /** The task is ticked off. A quick check is, whatever the score. */
   complete: boolean;
   attempts: number;
   /** False after 3 tries. The topic comes back in the next session instead. */
   canRetry: boolean;
   sessionComplete: boolean;
   message: Encouragement;
};

export type StudyTaskResult = { session: StudySession; outcome: StudyTaskOutcome | null };

function eligiblePlan (userid: string) {
   const today = londonToday();
   return and(
      eq(studyPlansTable.userid, userid),
      eq(studyPlansTable.active, true),
      lte(studyPlansTable.startDate, today),
      or(isNull(studyPlansTable.examDate), gt(studyPlansTable.examDate, today)),
   );
}

/** Today's sessions this activity could belong to, soonest exam first. */
async function findTask (userid: string, input: TrackPlanActivityProps) {
   const rows = await db
      .select({ session: studySessionsTable })
      .from(studySessionsTable)
      .innerJoin(studyPlansTable, eq(studyPlansTable.planId, studySessionsTable.planId))
      .where(and(
         eligiblePlan(userid),
         eq(studyPlansTable.subjectInformation, input.subjectInformation),
         eq(studySessionsTable.day, input.day),
         input.planId ? eq(studyPlansTable.planId, input.planId) : undefined,
         input.sessionId ? eq(studySessionsTable.id, input.sessionId) : undefined,
      ))
      .orderBy(asc(studyPlansTable.examDate), asc(studyPlansTable.planId));

   const matches = rows.flatMap(({ session }) => session.tasks
      .filter(task => task.source.id === input.sourceId && task.type === input.type)
      .map(task => ({ session, task })));

   if (input.sessionId || input.taskId) {
      return matches.find(({ session, task }) => session.id === input.sessionId && task.id === input.taskId) ?? null;
   }
   if (input.event.kind === "skip") return null;
   return matches.find(({ task }) => !!input.resourceId && task.resourceId === input.resourceId)
      ?? matches.find(({ task }) => !task.done)
      ?? null;
}

/**
 * The score of a saved quiz, or null if it can't count for this task: it has to be this student's own, about this
 * topic, taken since the session's day, and not already used for another task. The score sent by the page is ignored.
 */
async function savedQuizScore (userid: string, quizId: string, subjectInformation: string, task: StudyTask, session: StudySession) {
   const quiz = await findQuiz(userid, quizId);
   if (!quiz?.createdAt) return null;
   if (topicKey(`${quiz.subjectLevel ?? ""} ${quiz.subject ?? ""}`) !== topicKey(subjectInformation)) return null;
   if (quiz.noteid !== task.source.id && topicKey(quiz.topic) !== topicKey(task.source.name)) return null;
   if (toLondonDay(quiz.createdAt) < session.day) return null;
   if (session.tasks.some(other => other.id !== task.id && other.resourceId === quizId)) return null;

   let questions = 0;
   try { questions = JSON.parse(quiz.quizJson ?? "[]").length; } catch {}
   const score = questions && quiz.score !== null ? (100 * quiz.score) / questions : quiz.scorePercentage;
   return score === null ? null : Math.round(Math.min(100, Math.max(0, score)));
}

async function ownsMaterial (userid: string, type: "notes" | "flashcards", id: string) {
   const rows = type === "notes"
      ? await db.select({ id: notesTable.noteid }).from(notesTable).where(and(eq(notesTable.userid, userid), eq(notesTable.noteid, id))).limit(1)
      : await db.select({ id: flashcardsTable.flashcardId }).from(flashcardsTable).where(and(eq(flashcardsTable.userid, userid), eq(flashcardsTable.flashcardId, id))).limit(1);
   return rows.length > 0;
}

/** What changes on the task, or null when this activity doesn't count for it. */
async function changeFor (userid: string, plan: StudyPlan, session: StudySession, task: StudyTask, input: TrackPlanActivityProps) {
   const { event, resourceId } = input;
   if (event.kind === "skip") return { change: { skipped: true } satisfies Partial<StudyTask> };

   if (task.type === "notes" || task.type === "flashcards") {
      if (!resourceId || !(await ownsMaterial(userid, task.type, resourceId))) return null;
      // Opening something they skipped, or no longer need, doesn't put it back on the list. Finishing it does tick it off.
      return { change: event.kind === "finish" ? { resourceId, done: true, skipped: false } : { resourceId } };
   }

   // Opening a quiz only starts the session. The last try's result stays until there's a new one.
   if (event.kind === "start") return { change: {} };

   const score = task.type === "quiz"
      ? resourceId ? await savedQuizScore(userid, resourceId, plan.subjectInformation ?? "", task, session) : null
      : event.score !== null && Number.isFinite(event.score) ? Math.round(Math.min(100, Math.max(0, event.score))) : null;
   if (score === null) return null;

   const attempt = evaluateTaskAttempt(task, score, passMarkFor(plan.targetGrade));
   return {
      // Out of tries: the session carries on without it, and the topic comes back next time.
      change: {
         resourceId: task.type === "quiz" ? resourceId : null, score, attempts: attempt.attempts,
         done: attempt.complete, skipped: !attempt.complete && !attempt.canRetry,
      },
      attempt: { ...attempt, score },
   };
}

export async function trackStudyTask (userid: string, input: TrackPlanActivityProps): Promise<StudyTaskResult | null> {
   for (let retry = 0; retry < 4; retry++) {
      const match = await findTask(userid, input);
      if (!match) return null;
      const { session, task } = match;
      const [plan] = await db.select().from(studyPlansTable)
         .where(and(eq(studyPlansTable.planId, session.planId), eq(studyPlansTable.userid, userid))).limit(1);
      if (!plan) return null;

      // Already ticked off, or the same quiz sent twice.
      if (task.done || (task.type === "quiz" && input.event.kind === "finish" && task.resourceId === input.resourceId)) {
         return { session, outcome: null };
      }

      const result = await changeFor(userid, plan, session, task, input);
      if (!result) return null;

      const tasks = applyToTasks(session.tasks, task.id, result.change);
      const { complete, over } = sessionProgress(tasks);
      const now = new Date();
      const [updated] = await db
         .update(studySessionsTable)
         .set({
            tasks, status: complete ? "completed" : over ? "partial" : "in_progress",
            startedAt: session.startedAt ?? now,
            completedAt: complete ? session.completedAt ?? now : null,
            version: session.version + 1,
         })
         .where(and(
            eq(studySessionsTable.id, session.id),
            eq(studySessionsTable.version, session.version),
            exists(db.select({ id: studyPlansTable.planId }).from(studyPlansTable)
               .where(and(eq(studyPlansTable.planId, session.planId), eligiblePlan(userid)))),
         ))
         .returning();
      // Someone else changed the session in between, so look again.
      if (!updated) continue;

      if (!result.attempt) return { session: updated, outcome: null };
      return { session: updated, outcome: await recordAttempt(userid, plan, updated, task, result.attempt, input.resourceId) };
   }
   throw Error("Session changed. Retry the task update.");
}

type Attempt = ReturnType<typeof evaluateTaskAttempt> & { score: number };

/** Keeps the try, and works out what to tell the student. The task is already updated, so a problem here never undoes it. */
async function recordAttempt (userid: string, plan: StudyPlan, session: StudySession, task: StudyTask, attempt: Attempt, resourceId: string | null): Promise<StudyTaskOutcome> {
   const needed = passMarkFor(plan.targetGrade);
   const base = {
      planId: plan.planId, score: attempt.score, needed, passed: attempt.passed, complete: attempt.complete,
      attempts: attempt.attempts, canRetry: attempt.canRetry, sessionComplete: session.status === "completed",
   };

   const [context] = await Promise.all([
      loadEncouragementInput(userid, plan).catch(err => {
         console.error("Could not load study progress", err);
         return null;
      }),
      db.insert(studyTaskAttemptsTable).values({
         planId: plan.planId, sessionId: session.id, taskId: task.id, topicId: task.source.id, type: task.type === "fitb" ? "fitb" : "quiz",
         attempt: attempt.attempts, score: attempt.score, needed, passed: attempt.passed, resourceId,
      }).onConflictDoNothing().catch(err => console.error("Could not record the attempt", err)),
   ]);

   const progress = context?.topics.find(topic => topic.id === task.source.id)?.progress;
   // Fill in the blanks scores aren't quiz scores, so they aren't compared with them.
   const previousScore = task.type === "quiz" ? progress?.previousScore ?? null : null;
   const input: EncouragementInput = context ?? {
      subject: plan.subjectInformation ?? "", targetGrade: plan.targetGrade, daysToExam: null, topics: [], sessionsInARow: 0, today: session.day,
   };
   return {
      ...base,
      message: quizEncouragement({
         topic: task.source.name, score: attempt.score, needed, purpose: task.purpose, passed: attempt.passed, canRetry: attempt.canRetry,
         attempts: attempt.attempts, previousScore,
         nextReview: task.type === "quiz" ? reviewInWords(plan, progress?.nextReview ?? null, session.day) : null,
      }, input),
   };
}

const dayName = new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: "UTC" });

/** "on Thursday", "in about 2 weeks". The first study day once a recall is due, or null if that's after the exam. */
function reviewInWords (plan: StudyPlan, due: string | null, today: string) {
   if (!due) return null;
   const day = nextStudyDay(plan, addDays(due, -1));
   if (!day) return null;
   const days = daysBetween(today, day);
   if (days <= 1) return "tomorrow";
   if (days < 7) return `on ${dayName.format(new Date(day))}`;
   const weeks = Math.round(days / 7);
   return weeks === 1 ? "in about a week" : `in about ${weeks} weeks`;
}

/** Everything Grxnd's encouraging messages are allowed to be based on. */
export async function loadEncouragementInput (userid: string, plan: StudyPlan) {
   const today = londonToday();
   const [materials, sessions] = await Promise.all([
      loadStudyMaterials(userid),
      db.select().from(studySessionsTable).where(and(
         eq(studySessionsTable.planId, plan.planId),
         gte(studySessionsTable.day, addDays(today, -90)),
      )).orderBy(desc(studySessionsTable.day)),
   ]);
   const topics = planTopics(plan, materials, sessions);
   return {
      subject: plan.subjectInformation ?? "",
      targetGrade: plan.targetGrade,
      daysToExam: plan.examDate ? daysBetween(today, plan.examDate) : null,
      topics,
      sessionsInARow: sessionsInARow(plan, sessions, today),
      today,
   };
}
