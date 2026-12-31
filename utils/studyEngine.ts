// The rules behind study plans: pass marks, topic mastery, spaced recall, missed sessions and exam readiness.
// Everything here is plain calculation (no database, no clock), so it can be tested on its own.
// Days are always YYYY-MM-DD in UK time.

/** What a quiz has to score for each target grade. Real grade boundaries change every year, so these aim a little above them. */
const PASS_MARKS: Record<string, number> = { a: 80, b: 70, c: 60, d: 50 };
export const DEFAULT_PASS_MARK = 60;

/** After this many fails in one session, the topic moves to targeted revision on another day. */
export const MAX_ATTEMPTS = 3;

/** Days until the next recall, after the 1st, 2nd, 3rd... time in a row a topic is remembered. */
const RECALL_INTERVALS = [1, 3, 7, 14, 30, 60];

/** Remembered on this many separate occasions = it has stuck. */
const LASTING_STAGE = 3;

const DAY = 86_400_000;

export const topicKey = (value: string | null | undefined) =>
   (value ?? "").normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();

export const addDays = (day: string, days: number) => new Date(Date.parse(day) + days * DAY).toISOString().slice(0, 10);
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY);
const weekday = (day: string) => new Date(day).getUTCDay();

export const targetGrades = ["A", "B", "C", "D"] as const;

/** "A" to "D", or null when the plan has no target we know. */
export function gradeOf (targetGrade: string | null | undefined) {
   const grade = targetGrade?.trim().toUpperCase();
   return targetGrades.find(known => known === grade) ?? null;
}

export const passMarkFor = (targetGrade: string | null | undefined) =>
   PASS_MARKS[targetGrade?.trim().toLowerCase() ?? ""] ?? DEFAULT_PASS_MARK;

// ---------- Topic mastery ----------

export type QuizResult = { score: number; day: string; at: number };

/**
 * 0 to 100 from quizzes only, or null when the topic has never been tested. Reading notes never changes it.
 * The latest 3 count, newest most, exactly like the Exam Ready Score.
 */
export function calculateMastery (results: QuizResult[]): number | null {
   if (!results.length) return null;
   const latest = [...results].sort((a, b) => a.at - b.at).slice(-3);
   const total = latest.reduce((sum, result, i) => sum + result.score * (i + 1), 0);
   return Math.round(total / latest.reduce((sum, _, i) => sum + i + 1, 0));
}

export type TopicStatus = "Unknown" | "Struggling" | "Progressing" | "Strong" | "Excellent";

export function topicStatus (mastery: number | null): TopicStatus {
   if (mastery === null) return "Unknown";
   if (mastery >= 85) return "Excellent";
   if (mastery >= 70) return "Strong";
   if (mastery >= 50) return "Progressing";
   return "Struggling";
}

export const scheduleNextReview = (stage: number, day: string) =>
   addDays(day, RECALL_INTERVALS[Math.min(Math.max(stage, 1), RECALL_INTERVALS.length) - 1]);

export type TopicProgress = {
   mastery: number | null;
   status: TopicStatus;
   /** Whether the latest quiz reached the pass mark. */
   passing: boolean;
   /** Fails in a row, up to now. */
   fails: number;
   /** Times it has been remembered with a proper gap in between. */
   stage: number;
   lasting: boolean;
   /** When to quiz it again. Null while it's new or needs work. */
   nextReview: string | null;
   lastDay: string | null;
   firstScore: number | null;
   /** The score before the latest one. */
   previousScore: number | null;
};

/** Replays a topic's quiz results in order, so results from before this system existed count too. */
export function topicProgress (results: QuizResult[], passMark: number): TopicProgress {
   const ordered = [...results].sort((a, b) => a.at - b.at);
   let stage = 0, fails = 0;
   let nextReview: string | null = null;

   ordered.forEach((result, i) => {
      const passed = result.score >= passMark;
      fails = passed ? 0 : fails + 1;

      // Several tries on one day are one occasion, and the last try is the one that counts.
      if (ordered[i + 1]?.day === result.day) return;
      if (!passed) {
         stage = Math.max(0, stage - 2);
         nextReview = null;
      } else if (!nextReview || result.day >= nextReview) {
         stage = Math.min(stage + 1, RECALL_INTERVALS.length);
         nextReview = scheduleNextReview(stage, result.day);
      }
   });

   const mastery = calculateMastery(ordered);
   const last = ordered.at(-1);
   const passing = !!last && last.score >= passMark;
   return {
      mastery, status: topicStatus(mastery), passing, fails, stage, nextReview,
      lasting: passing && stage >= LASTING_STAGE,
      lastDay: last?.day ?? null,
      firstScore: ordered[0]?.score ?? null,
      previousScore: ordered.at(-2)?.score ?? null,
   };
}

/** Higher comes first: topics that need work, then ones due a recall, then new ones, then the rest. */
export function calculateTopicPriority (topic: TopicProgress, today: string): number {
   if (topic.mastery === null) return 100;
   if (!topic.passing) return 300 + (100 - topic.mastery) + Math.min(topic.fails, 5) * 10;
   if (topic.nextReview && topic.nextReview <= today) return 200 + Math.min(daysBetween(topic.nextReview, today), 60) + (100 - topic.mastery) / 100;
   return topic.nextReview ? 60 - Math.min(daysBetween(today, topic.nextReview), 60) : 0;
}

// ---------- Marking ----------

/** A quick check has no pass mark: handing it in is enough. */
export function evaluateTaskAttempt (task: Pick<StudyTask, "purpose" | "attempts">, score: number, passMark: number) {
   const attempts = (task.attempts ?? 0) + 1;
   const passed = score >= passMark;
   const complete = passed || task.purpose === "check";
   return { attempts, passed, complete, canRetry: !complete && attempts < MAX_ATTEMPTS };
}

const isOpen = (task: StudyTask) => !task.done && !task.skipped;

/** Where a session stands. It's complete once every quiz is passed (a skipped quick check doesn't count against it). */
export function sessionProgress (tasks: StudyTask[]) {
   const quizzes = tasks.filter(task => task.type === "quiz");
   const quizDone = new Set(quizzes.filter(quiz => quiz.done).map(quiz => quiz.source.id));
   const covered = (task: StudyTask) => task.done || (!!task.skipped && task.type !== "quiz" && quizDone.has(task.source.id));
   const complete = quizzes.some(quiz => quiz.done) && quizzes.every(quiz => quiz.done || (quiz.purpose === "check" && quiz.skipped));
   const open = complete ? [] : tasks.filter(isOpen);
   return {
      complete, open,
      over: open.length === 0,
      completed: tasks.filter(covered).length,
      total: tasks.length,
   };
}

/** The tasks after one is finished, failed or skipped. */
export function applyToTasks (tasks: StudyTask[], taskId: string, change: Partial<StudyTask>): StudyTask[] {
   const target = tasks.find(task => task.id === taskId);
   if (!target) return tasks;
   // Passing a topic's quiz, or moving on from it, also settles the revision that led up to it.
   const settles = target.type === "quiz" && (change.done || change.skipped);
   return tasks.map(task => {
      if (task.id === taskId) return { ...task, ...change };
      if (settles && task.source.id === target.source.id && task.type !== "quiz" && isOpen(task)) return { ...task, skipped: true };
      return task;
   });
}

// ---------- Schedule ----------

export type PlanSchedule = { days: number[]; minutes: number; startDate: string; examDate: string | null };

/** Study days from today up to, and not including, the exam. Null without an exam date. */
export function remainingSlots (today: string, plan: PlanSchedule) {
   if (!plan.examDate) return null;
   const start = today > plan.startDate ? today : plan.startDate;
   const days = Math.max(0, daysBetween(start, plan.examDate));
   const studyDays = new Set(plan.days);
   let slots = Math.floor(days / 7) * studyDays.size;
   for (let i = 0; i < days % 7; i++) if (studyDays.has(weekday(addDays(start, i)))) slots++;
   return slots;
}

type PastSession = { day: string; status: string; tasks: StudyTask[] };

const worked = (session: PastSession) =>
   session.status === "completed" || session.tasks.some(task => task.done || (task.attempts ?? 0) > 0);

/**
 * Study days that went by with nothing done, since the plan was last looked at. Their work isn't piled onto
 * today: the topics simply stay at the front of the queue, inside the normal session length.
 */
export function reconcileStudyPlan (plan: PlanSchedule & { reconcileFrom: string }, sessions: PastSession[], today: string) {
   const from = [plan.startDate, plan.reconcileFrom, addDays(today, -60)].sort().at(-1)!;
   const done = new Set(sessions.filter(worked).map(session => session.day));
   const missed: string[] = [];
   for (let day = from; day < today; day = addDays(day, 1)) {
      if (plan.days.includes(weekday(day)) && !done.has(day)) missed.push(day);
   }
   return missed;
}

/** Finished sessions in a row, counting back over the plan's study days. Today only counts once it's finished. */
export function sessionsInARow (plan: PlanSchedule, sessions: Pick<PastSession, "day" | "status">[], today: string) {
   const done = new Set(sessions.filter(session => session.status === "completed").map(session => session.day));
   let count = done.has(today) ? 1 : 0;
   for (let day = addDays(today, -1); day >= plan.startDate; day = addDays(day, -1)) {
      if (done.has(day)) count++;
      else if (plan.days.includes(weekday(day))) break;
   }
   return count;
}

/** Whether the time left before the exam is enough to get every topic to the target. */
export function calculateExamReadiness (topics: TopicProgress[], plan: PlanSchedule, today: string) {
   const slots = remainingSlots(today, plan);
   // Learning a topic takes about 30 minutes and fixing one about 25, plus short recalls until it sticks.
   const neededMinutes = topics.reduce((sum, topic) =>
      sum + (topic.mastery === null ? 30 : topic.passing ? 0 : 25) + Math.max(0, LASTING_STAGE - topic.stage) * 5, 0);
   const onTarget = topics.filter(topic => topic.passing).length;
   if (slots === null) return { onTarget, slots, neededMinutes, enoughTime: true, minutesPerSession: null };
   const minutesPerSession = slots ? Math.ceil(neededMinutes / slots / 5) * 5 : null;
   return { onTarget, slots, neededMinutes, enoughTime: neededMinutes <= slots * plan.minutes, minutesPerSession };
}
