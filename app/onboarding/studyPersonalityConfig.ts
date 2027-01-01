import { moduleOf } from "@/lib/studentType"
import { selectStudyPersonality } from "./studyPersonalityVariants"

export const studyPersonalities = {
   starting: {
      title: "The Rising Scholar",
      emoji: "🌱",
      animation: "challenge",
      traits: ["Curious", "Determined", "Growing"],
      color: "#16a34a",
      background: "#dcfce7",
      description: "You've got the ambition, but figuring out where to start can be overwhelming.",
      solution: "We'll give you a clear starting point and break your revision into manageable steps.",
      features: [
         {
            emoji: "📅",
            title: "Study Planner",
            description: "Know exactly what to study each day."
         },
         {
            emoji: "📝",
            title: "Smart Notes",
            description: "Understand difficult topics more easily."
         },
         {
            emoji: "💡",
            title: "Grxnd Tutor",
            description: "Get help whenever you're stuck."
         }
      ]
   },

   recall: {
      title: "The Forgetful Genius",
      emoji: "🧠",
      animation: "recall",
      traits: ["Curious", "Reflective", "Persistent"],
      color: "#7c3aed",
      background: "#ede9fe",
      description: "You put the time into studying, but remembering everything afterwards can be frustrating.",
      solution: "We'll help you practise recalling information so you can remember it when it matters.",
      features: [
         {
            emoji: "🃏",
            title: "Flashcards",
            description: "Revisit important concepts regularly."
         },
         {
            emoji: "🧠",
            title: "Personalised Quizzes",
            description: "Test what you actually remember."
         },
         {
            emoji: "✏️",
            title: "Fill in the Blank",
            description: "Practise recalling important details."
         }
      ]
   },

   application: {
      title: "The Deep Thinker",
      emoji: "💭",
      animation: "application",
      traits: ["Analytical", "Thoughtful", "Curious"],
      color: "#2563eb",
      background: "#dbeafe",
      description: "You understand what you're learning, but applying that knowledge to unfamiliar questions can be difficult.",
      solution: "We'll help you connect what you've learnt to practical questions and worked examples.",
      features: [
         {
            emoji: "💡",
            title: "Grxnd Tutor",
            description: "Understand how to approach questions."
         },
         {
            emoji: "🧩",
            title: "Practice Quizzes",
            description: "Apply your knowledge in different ways."
         },
         {
            emoji: "📝",
            title: "Smart Notes",
            description: "Explore concepts through examples."
         }
      ]
   },

   procrastination: {
      title: "The Last-Minute Legend",
      emoji: "⚡",
      animation: "procrastination",
      traits: ["Spontaneous", "Ambitious", "Adaptable"],
      color: "#ea580c",
      background: "#ffedd5",
      description: "You know what you want to achieve, but getting started and staying consistent can be difficult.",
      solution: "We'll make studying easier to start with short activities and a routine that fits your week.",
      features: [
         {
            emoji: "📅",
            title: "Study Planner",
            description: "Build a manageable study routine."
         },
         {
            emoji: "⚡",
            title: "Quick Quizzes",
            description: "Make progress even on busy days."
         },
         {
            emoji: "📈",
            title: "Progress Tracking",
            description: "See how far you've come."
         }
      ]
   },

   challenge: {
      title: "The High Achiever",
      emoji: "🏆",
      animation: "challenge",
      traits: ["Ambitious", "Driven", "Competitive"],
      color: "#ca8a04",
      background: "#fef9c3",
      description: "You're looking for opportunities to challenge yourself and discover what you're capable of.",
      solution: "We'll give you opportunities to tackle harder questions and identify gaps in your knowledge.",
      features: [
         {
            emoji: "🏆",
            title: "Challenging Quizzes",
            description: "Push your understanding further."
         },
         {
            emoji: "🎯",
            title: "Exam Ready Score",
            description: "Check your preparation for exams."
         },
         {
            emoji: "📊",
            title: "Progress Tracking",
            description: "Monitor your improvement over time."
         }
      ]
   },

   exploring: {
      title: "The Curious Explorer",
      emoji: "🚀",
      animation: "exploring",
      traits: ["Open-minded", "Creative", "Curious"],
      color: "#0891b2",
      background: "#cffafe",
      description: "You're open to discovering new ways to learn and finding what works best for you.",
      solution: "We'll help you explore different study methods and build a routine around the ones you enjoy.",
      features: [
         {
            emoji: "📝",
            title: "Smart Notes",
            description: "Explore topics in a simpler format."
         },
         {
            emoji: "🃏",
            title: "Flashcards",
            description: "Discover a different way to revise."
         },
         {
            emoji: "🧩",
            title: "Interactive Quizzes",
            description: "Make learning more interactive."
         }
      ]
   }
};

export type Answers = Record<string, string | string[] | undefined | null>;

const subjectNames: Record<string, string> = {
   math: "Maths",
   english: "English",
   physics: "Physics",
   biology: "Biology",
   chemistry: "Chemistry",
   computer_science: "Computer Science",
   administration: "Administration"
};

const levelNames: Record<string, string> = {
   advanced_higher: "Advanced Higher",
   higher: "Higher",
   national_5: "National 5"
};

/** How each kind of student says the grade they want. School students, and grades that aren't here, use the letter. */
const gradeNames: Record<string, Record<string, string>> = {
   university: { A: "a First", B: "a 2:1", C: "a 2:2" },
   college: { A: "the top grade", B: "a good grade" },
   independent: { A: "the top grade", B: "a good grade" }
};

export function getStudyPersonality(answers: Answers, name: string) {
   const personality = selectStudyPersonality(answers, studyPersonalities);
   const firstName = name.trim().split(/\s+/)[0] || "there";

   const subject = subjectNames[String(answers.subject)] ?? "";
   const level = levelNames[String(answers.subjectLevel)] ?? "";

   const module = moduleOf(answers);
   const course = module || [level, subject]
      .filter(Boolean)
      .join(" ") || "your studies";

   const grade = String(answers.targetGrade ?? answers.target_grade ?? "").trim().toUpperCase();

   const gradeName = gradeNames[String(answers.studentType)]?.[grade]
      ?? `${grade === "A" ? "an" : "a"} ${grade}`;

   const days = Array.isArray(answers.studyDays)
      ? answers.studyDays.length
      : 0;

   const minutes = Number(answers.sessionMinutes) || 0;

   const weeklyMinutes = days * minutes;
   const monthlyMinutes = weeklyMinutes * 4;

   const monthlyHours = Number(
      (monthlyMinutes / 60).toFixed(1)
   );

   const goals: Record<string, string> = {
      pass: `You want to pass ${course}.`,

      target_grade: grade
         ? `You're aiming for ${gradeName} in ${course}.`
         : `You're working towards your target grade in ${course}.`,

      confidence: `You want to feel prepared and confident in ${course}.`,

      consistency: `You want to build a consistent routine for ${course}.`
   };

   const encouragements: Record<string, string> = {
      need_help: "You don't have to figure everything out today. We'll take it one step at a time.",
      can_start: "You've already taken the first step. Let's turn that into a routine you can stick to.",
      confident: "You're ready to challenge yourself. Let's see how far you can take it."
   };

   const goalMessage = goals[String(answers.goal)]
      ?? `You're ready to make progress in ${course}.`;

   const encouragement = encouragements[String(answers.confidence)]
      ?? (module ? `Let's get you through ${module}, one session at a time.` : "Let's make every study session count.");

   const supportedSchool =
      answers.studentType === "school" &&
      Boolean(subject) &&
      Boolean(level);

   const activity = supportedSchool
      ? answers.activity
      : undefined;

   const buttonLabel = activity === "quiz"
      ? "Start Practising"
      : activity === "study_plan"
         ? "Get my study plan"
         : "Continue";

   return {
      ...personality,
      firstName,
      course,
      goalMessage,
      encouragement,
      days,
      minutes,
      weeklyMinutes,
      monthlyHours,
      activity,
      buttonLabel
   };
}