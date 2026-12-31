'use client'
import { FlashcardMakingLoader, NoteMakingLoader, QuizLoader } from "@/components/SubjectLoaders/SubjectLoaders";
import { pluralSuffixer } from "@/lib/str";

// What study plan tasks are called and look like, on Home and the plan page.
// The app has the same words: src/lib/studyPlan.ts. Keep them the same.

export const taskLabels: Record<StudyTask["type"], string> = {
   notes: "Review notes", quiz: "Take a quiz", flashcards: "Practise flashcards", fitb: "Fill in the blanks",
};

export const taskCtaLabels: Record<StudyTask["type"], string> = {
   notes: "Review Notes", quiz: "Start quiz", flashcards: "Start flashcards", fitb: "Start questions",
};

export const taskCta = (task: StudyTask) =>
   !task.attempts ? taskCtaLabels[task.type] : task.type === "fitb" ? "Try again" : "Try a fresh quiz";

const size = 80;
export const taskIcons: Record<StudyTask["type"], React.JSX.Element> = {
   quiz: <QuizLoader size={size} />,
   notes: <NoteMakingLoader size={size} />,
   flashcards: <FlashcardMakingLoader size={size} />,
   fitb: <NoteMakingLoader size={size} />,
};

const quizLabels: Record<NonNullable<StudyTask["purpose"]>, string> = {
   check: "Quick check", learn: "Take a quiz", improve: "Take a quiz", recall: "Quick recall", exam: "Exam practice",
};

export const taskLabel = (task: StudyTask) =>
   task.type === "quiz" && task.purpose ? quizLabels[task.purpose] : taskLabels[task.type];

/** One line on why this task is here, or what it takes to tick it off. */
export function taskHint (task: StudyTask, passMark: number) {
   if (task.type === "quiz" || task.type === "fitb") {
      if (task.purpose === "check") return "Just to see what you already know. Any score is fine.";
      if (task.attempts) return `You got ${task.score}%. Get ${passMark}% to tick this off.`;
      if (task.purpose === "recall") return `Do you still remember this? Get ${passMark}% to tick it off.`;
      return `Get ${passMark}% to tick this off.`;
   }
   if (task.simple && task.purpose === "improve") return "A simpler explanation this time.";
   if (task.purpose === "improve") return "This one needs a bit more work.";
   if (task.purpose === "learn") return "A new topic.";
   return null;
}

export function formatTaskTime (minutes: number) {
   const hours = Math.floor(minutes / 60);
   return hours ? `${hours} ${pluralSuffixer("hour", hours, "s")}` : `${minutes} ${pluralSuffixer("min", minutes, "s")}`;
}
