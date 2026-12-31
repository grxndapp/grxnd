import { gradeOf, passMarkFor, TopicProgress } from "./studyEngine";

// What Grxnd says along the way. Every claim about a grade or an exam has to be backed by quiz results.
// The app shows the same text, because the website sends it.

export type Encouragement = { title: string; text: string };

export type EncouragementInput = {
   subject: string;
   targetGrade: string | null;
   daysToExam: number | null;
   topics: { name: string; progress: TopicProgress }[];
   sessionsInARow: number;
   today: string;
};

const nextGradeUp: Record<string, string> = { B: "A", C: "B", D: "C" };
const an = (grade: string) => (grade === "A" ? "an A" : `a ${grade}`);

/** How they're doing across every topic they've been tested on. */
function summary ({ topics }: Pick<EncouragementInput, "topics">) {
   const tested = topics.filter(topic => topic.progress.mastery !== null);
   const average = tested.length ? tested.reduce((sum, topic) => sum + topic.progress.mastery!, 0) / tested.length : 0;
   return { tested: tested.length, average, onTarget: tested.filter(topic => topic.progress.passing).length, total: topics.length };
}

/** Working above their target, on enough of the subject for it to mean something. */
function gradeInReach (input: EncouragementInput) {
   const grade = gradeOf(input.targetGrade);
   const higher = grade && nextGradeUp[grade];
   if (!higher) return null;
   const { tested, average, total } = summary(input);
   return tested >= Math.max(3, Math.ceil(total / 3)) && average >= passMarkFor(higher) ? higher : null;
}

export function streakMessage (sessions: number): Encouragement | null {
   if (sessions < 3) return null;
   if (sessions >= 10) return { title: `${sessions} sessions in a row 🔥`, text: "That's a serious habit. Your future self is going to thank you." };
   if (sessions >= 5) return { title: `${sessions} sessions in a row 🔥`, text: "Wow, you're amazing. Keep it rolling." };
   return { title: `${sessions} sessions in a row 🔥`, text: "You're building something here. Keep going." };
}

/** The line on the study plan page. Null when there's nothing true and useful to say yet. */
export function planEncouragement (input: EncouragementInput): Encouragement | null {
   const { tested, average, onTarget, total } = summary(input);
   const grade = gradeOf(input.targetGrade);
   const options: Encouragement[] = [];

   const higher = gradeInReach(input);
   if (higher) options.push({ title: `Aiming for ${an(grade!)}?`, text: `At this pace you might even get ${an(higher)} 👀` });

   if (input.daysToExam !== null && input.daysToExam >= 10 && input.daysToExam <= 70 && onTarget >= Math.max(3, Math.ceil(total / 2))) {
      const weeks = Math.round(input.daysToExam / 7);
      options.push({
         title: "You're doing amazing 🌟",
         text: `In ${weeks <= 4 ? "a few" : weeks} weeks your exam is going to feel like a quiz.`,
      });
   }

   const streak = streakMessage(input.sessionsInARow);
   if (streak) options.push(streak);

   if (tested >= 2 && onTarget === tested && average >= 80) {
      options.push({ title: "You're smashing it 💪", text: `You've hit your target on all ${tested} topics so far.` });
   }

   const climbed = [...input.topics]
      .filter(({ progress }) => progress.passing && progress.mastery !== null && progress.mastery - progress.firstScore! >= 20)
      .sort((a, b) => (b.progress.lastDay ?? "").localeCompare(a.progress.lastDay ?? ""))[0];
   if (climbed) {
      options.push({ title: "Look how far you've come 📈", text: `${climbed.name} started at ${climbed.progress.firstScore}%. Now you're at ${climbed.progress.mastery}%.` });
   }

   // A different one each day, rather than the same line all week.
   if (options.length) return options[Math.floor(Date.parse(input.today) / 86_400_000) % options.length];
   if (onTarget > 0) return { title: "Nice start 👏", text: `${onTarget} ${onTarget === 1 ? "topic" : "topics"} on target already. One session at a time.` };
   if (tested > 0) return { title: "You've got this 💙", text: "We know what to work on now, so every session counts from here." };
   return null;
}

type QuizOutcome = {
   topic: string; score: number; needed: number; purpose: StudyTask["purpose"];
   passed: boolean; canRetry: boolean; attempts: number;
   /** Their score on this topic the time before. */
   previousScore: number | null;
   /** The next time this topic comes up, in words. */
   nextReview: string | null;
};

/** What they see the moment a plan quiz ends. */
export function quizEncouragement (outcome: QuizOutcome, input: EncouragementInput): Encouragement {
   const { score, needed, previousScore, attempts } = outcome;
   const again = outcome.nextReview ? ` We'll check you still remember it ${outcome.nextReview}.` : "";

   if (outcome.passed) {
      const higher = gradeInReach(input);
      if (score >= 90) return { title: "You're smashing it 💪", text: higher ? `At this pace you might even get ${an(higher)}.${again}` : `${score}% on ${outcome.topic}.${again}` };
      if (previousScore !== null && score - previousScore >= 20) return { title: `Up from ${previousScore}% 📈`, text: `That's what practice does.${again}` };
      if (attempts > 1) return { title: "That's how it's done 🙌", text: `You stuck with it and passed.${again}` };
      return { title: "Target hit 🎯", text: `You needed ${needed}% and got ${score}%.${again}` };
   }

   if (outcome.purpose === "check") {
      return { title: "Good to know 👍", text: "This was just to see where you're at. We'll build your next sessions around it." };
   }
   if (!outcome.canRetry) {
      return { title: "Let's come back to this one", text: `You gave it a proper go. We'll bring ${outcome.topic} back with a simpler explanation.` };
   }
   if (previousScore !== null && score > previousScore) {
      return { title: "You're getting closer 👀", text: `Up from ${previousScore}% to ${score}%. You need ${needed}% to tick this off.` };
   }
   if (needed - score <= 10) return { title: "So close 👀", text: `You got ${score}% and need ${needed}%. Look over your mistakes and go again.` };
   return { title: "Not there yet, and that's fine", text: `You need ${needed}% to tick this off. Look over your mistakes, then try a fresh quiz.` };
}
