import {
   addDays, calculateTopicPriority, daysBetween, PlanSchedule, remainingSlots, TopicProgress,
} from "./studyEngine";

export type Task = StudyTask;

/** One of the plan's topics, with how the student is doing on it and what they already have for it. */
export type PlanTopic = {
   id: string;
   name: string;
   progress: TopicProgress;
   /** Set when they already have a note or flashcards on it. */
   noteId?: string;
   flashcardId?: string;
   /** They were offered a quick check on it before. */
   checked?: boolean;
};

type SessionPlan = PlanSchedule & {
   active: boolean;
   selectedIds: string[] | null;
   pace: "slow" | "normal" | "fast";
   blocker: string | null;
};

type SessionInput = {
   plan: SessionPlan;
   today: string;
   topics: PlanTopic[];
   /** From onboarding: need_help, can_start or confident. */
   confidence?: string | null;
};

/** The longest a topic that keeps failing is left alone. */
const MAX_REST_DAYS = 4;

type Step = { type: StudyTask["type"]; minutes: number };

/** The activities that lead up to a topic's quiz, and the quiz. Shaped by what usually gets in the student's way. */
function blockFor (blocker: string | null, isNew: boolean): Step[] {
   const read = isNew ? 15 : 10;
   switch (blocker) {
      // Small steps, so it's easy to begin.
      case "procrastination":
      case "starting":
         return [{ type: "notes", minutes: 5 }, { type: "flashcards", minutes: 5 }, { type: "quiz", minutes: 5 }];
      // Knows it, but forgets it.
      case "recall":
         return [{ type: "notes", minutes: read - 5 }, { type: "flashcards", minutes: 10 }, { type: "quiz", minutes: 10 }];
      // Understands it, but struggles to use it.
      case "application":
         return [{ type: "notes", minutes: read - 5 }, { type: "fitb", minutes: 5 }, { type: "quiz", minutes: 15 }];
      default:
         return [{ type: "notes", minutes: read }, { type: "flashcards", minutes: 5 }, { type: "quiz", minutes: 10 }];
   }
}

const lengthOf = (steps: Step[]) => steps.reduce((sum, step) => sum + step.minutes, 0);

/** Makes a block fit the time left: drop the middle activity first, then shorten. Null when there isn't room for it. */
function fitBlock (steps: Step[], minutes: number): Step[] | null {
   if (lengthOf(steps) <= minutes) return steps;
   const short = steps.filter(step => step.type === "notes" || step.type === "quiz");
   if (lengthOf(short) <= minutes) return short;
   if (minutes < 10) return null;
   const quiz = minutes >= 20 ? 10 : 5;
   return [{ type: "notes", minutes: Math.min(minutes - quiz, 15) }, { type: "quiz", minutes: quiz }];
}

/** Revision for a topic they fell short on. After two fails in a row the explanations get simpler. */
export function generateRecoveryTasks (blocker: string | null, fails: number) {
   const steps = blockFor(blocker, false);
   const simple = fails >= 2;
   return {
      simple,
      // A different way in, when the usual one hasn't worked.
      steps: fails >= 3 ? steps.map(step => step.type === "flashcards" ? { ...step, type: "fitb" as const } : step) : steps,
   };
}

/**
 * Today's session: short recalls of topics that are due, then a mix of topics that need work and new ones,
 * always inside the plan's session length. Empty when today isn't a day to study.
 */
export function generateStudySession ({ plan, today, topics: allTopics, confidence }: SessionInput): StudyTask[] {
   if (!Number.isSafeInteger(plan.minutes) || plan.minutes < 1) throw Error("Invalid session minutes");
   if (!plan.active || today < plan.startDate || (plan.examDate && today >= plan.examDate)
      || !plan.days.includes(new Date(today).getUTCDay())) return [];

   const topics = [...new Map(allTopics.map(topic => [topic.id, topic])).values()]
      .filter(topic => plan.selectedIds === null || plan.selectedIds.includes(topic.id))
      .map(topic => ({ ...topic, priority: calculateTopicPriority(topic.progress, today) }))
      // Topics that are level stay in the order they're taught.
      .sort((a, b) => b.priority - a.priority);

   const due = topics.filter(({ progress }) => progress.passing && !!progress.nextReview && progress.nextReview <= today);
   const weak = topics.filter(({ progress }) => progress.mastery !== null && !progress.passing);
   const fresh = topics.filter(({ progress }) => progress.mastery === null);
   const steady = topics.filter(topic => topic.progress.passing && !due.includes(topic));

   const daysLeft = plan.examDate ? daysBetween(today, plan.examDate) : Infinity;
   const examSoon = daysLeft <= 14;
   const slots = remainingSlots(today, plan);
   const lastSessions = slots !== null && slots <= 2;

   const tasks: StudyTask[] = [];
   let left = plan.minutes;

   function add (topic: PlanTopic, step: Step, purpose: NonNullable<StudyTask["purpose"]>, simple = false) {
      const { progress } = topic;
      const task: StudyTask = {
         id: crypto.randomUUID(), source: { id: topic.id, name: topic.name }, type: step.type, minutes: step.minutes,
         resourceId: null, done: false, score: null, purpose,
      };
      if (step.type === "quiz") {
         task.questions = step.minutes >= 10 ? 10 : 5;
         if (progress.passing && (progress.mastery ?? 0) >= 85) task.difficult = true;
      }
      if (simple && step.type === "notes") task.simple = true;
      // A note that didn't help twice isn't worth reading a third time, so a simpler one is made instead.
      const openId = step.type === "notes" ? (simple && purpose === "improve" ? undefined : topic.noteId)
         : step.type === "flashcards" ? topic.flashcardId : undefined;
      if (openId) task.openId = openId;
      tasks.push(task);
      left -= step.minutes;
   }

   // 1. Recall what they've learned before it fades. More of the session goes on this close to the exam.
   const recallMinutes = examSoon ? 10 : 5;
   let recallBudget = Math.max(5, Math.floor(plan.minutes * (examSoon ? 0.5 : 0.25)));
   for (const topic of due) {
      const minutes = Math.min(recallMinutes, recallBudget, left);
      if (minutes < 5) break;
      add(topic, { type: "quiz", minutes: minutes >= 10 ? 10 : 5 }, examSoon ? "exam" : "recall");
      recallBudget -= minutes;
   }

   // 2. With nothing to go on yet, find out what they already know. Students who asked for help start by learning instead.
   const learnFirst = [...fresh];
   if (!topics.some(topic => topic.progress.mastery !== null) && !topics.some(topic => topic.checked) && confidence !== "need_help") {
      const checks = confidence === "confident" ? 4 : 2;
      const budget = Math.floor(plan.minutes / 2);
      // Always leave a topic to learn, if there's more than one.
      for (const topic of fresh.slice(0, Math.max(1, Math.min(checks, fresh.length - 1)))) {
         if ((tasks.length + 1) * 5 > Math.max(budget, 5) || left < 5) break;
         add(topic, { type: "quiz", minutes: 5 }, "check");
         learnFirst.splice(learnFirst.indexOf(topic), 1);
      }
   }

   // 3. Topics that need work and new topics take turns. In the last sessions before the exam, fixing comes first.
   const stretch = plan.minutes >= 120 ? 1.5 : 1;
   const paceStretch = plan.pace === "slow" ? 1.5 : plan.pace === "fast" ? 0.75 : 1;
   const resize = (steps: Step[]) => steps.map(step => ({
      ...step, minutes: Math.max(5, Math.round(step.minutes * stretch * (step.type === "quiz" ? 1 : paceStretch) / 5) * 5),
   }));
   let newTopics = 0;
   const maxNew = Math.max(1, Math.round((plan.pace === "slow" ? 1 : plan.pace === "fast" ? 3 : 2) * plan.minutes / 60));

   // A topic that keeps failing takes a few days off, so it can't hold up everything else. Not this close to the exam, though.
   const resting = (topic: PlanTopic) => !examSoon && topic.progress.fails >= 2 && !!topic.progress.lastDay
      && daysBetween(topic.progress.lastDay, today) <= Math.min(topic.progress.fails, MAX_REST_DAYS);
   const weakQueue = weak.filter(topic => !resting(topic));
   const restingQueue = weak.filter(resting);
   const freshQueue = learnFirst;
   let fixNext = true;
   while (left >= 10) {
      const canLearn = freshQueue.length > 0 && newTopics < maxNew;
      // With nothing else to work on, there's no reason to wait.
      if (!canLearn && !weakQueue.length) weakQueue.push(...restingQueue.splice(0));
      const fix: boolean = weakQueue.length > 0 && (fixNext || !canLearn || lastSessions);
      if (!fix && !canLearn) break;
      const topic = (fix ? weakQueue : freshQueue).shift()!;

      const recovery = fix ? generateRecoveryTasks(plan.blocker, topic.progress.fails) : null;
      const simple = recovery ? recovery.simple : confidence === "need_help";
      const steps = fitBlock(resize(recovery ? recovery.steps : blockFor(plan.blocker, true)), left);
      if (!steps) break;
      for (const step of steps) add(topic, step, fix ? "improve" : "learn", simple);
      if (!fix) newTopics++;
      fixNext = !fix;
   }

   // 4. Spare time keeps strong topics sharp, the ones due soonest first.
   for (const topic of [...due, ...steady].filter(topic => !tasks.some(task => task.source.id === topic.id)).slice(0, 3)) {
      if (left < 5) break;
      add(topic, { type: "quiz", minutes: left >= 10 ? 10 : 5 }, "exam");
   }
   // A very short session still needs something in it.
   const next = weakQueue[0] ?? freshQueue[0] ?? restingQueue[0];
   if (!tasks.length && next) add(next, { type: "quiz", minutes: Math.min(left, 5) }, next.progress.mastery === null ? "check" : "improve");

   return tasks;
}

/** The next day the plan is studied on, after the given day. */
export function nextStudyDay (plan: Pick<PlanSchedule, "days" | "examDate">, day: string) {
   for (let i = 1; i <= 7; i++) {
      const next = addDays(day, i);
      if (plan.examDate && next >= plan.examDate) return null;
      if (plan.days.includes(new Date(next).getUTCDay())) return next;
   }
   return null;
}
