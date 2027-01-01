// How each onboarding question looks: what Grxnd's book does, the picture beside it, what the
// book says back, and the icon next to each answer. The questions themselves are in
// onboardingQuestions. Keep this file the same in the app and on the website.
import { cues, type Cue } from "./studyCues";

export type Mood = "wave" | "point" | "think" | "focus" | "proud" | "shrug" | "love" | "cheer" | "patient" | "ready";
export type Scene = { mood: Mood; cue: Cue };
export type IconName =
  | "Backpack" | "Library" | "GraduationCap" | "Lightbulb" | "Calculator" | "Feather" | "Atom" | "Dna" | "FlaskConical" | "Laptop" | "FolderOpen"
  | "Rocket" | "TrendingUp" | "Sprout" | "Shapes" | "ClipboardList" | "PencilLine" | "Flag" | "FileText" | "Coffee" | "CircleCheck" | "Target"
  | "ShieldCheck" | "CalendarCheck" | "Trophy" | "Star" | "ThumbsUp" | "Smile" | "House" | "Wind" | "Compass" | "RotateCcw" | "CircleQuestionMark"
  | "Clock" | "Zap" | "Eye" | "LifeBuoy" | "Footprints" | "Flame" | "CalendarDays";

/** Icon colour and the soft colour behind it. Answers take them in order. */
export const tones: [string, string][] = [
  ["#1121ff", "#e6e8ff"], ["#d65f06", "#ffeedd"], ["#128a58", "#ddf7eb"], ["#a86d00", "#fff3cf"], ["#c1003d", "#ffe4ec"], ["#4a5678", "#eceffa"], ["#6a3fd6", "#eee7ff"],
];

type Look = {
  /** Under the question, when the question has no description of its own. */
  sub?: string;
  /** "list" is one answer per line, "grid" is two, "tiles" are small squares with a big word. */
  layout?: "list" | "grid" | "tiles";
  icons?: Record<string, IconName>;
  /** What the book says once they've picked. */
  says?: Record<string, string>;
};

const looks: Record<string, Look> = {
  welcome: { says: { go: "Let's go!" } },
  studentType: {
    layout: "grid",
    icons: { school: "Backpack", college: "Library", university: "GraduationCap", independent: "Lightbulb" },
    says: { school: "Love it!", college: "Nice one!", university: "Ooh, fancy!", independent: "Respect!" },
  },
  subject: {
    layout: "grid",
    icons: { math: "Calculator", english: "Feather", physics: "Atom", biology: "Dna", chemistry: "FlaskConical", computer_science: "Laptop", administration: "FolderOpen" },
    says: { math: "Numbers time!", english: "I love stories!", physics: "Zoom!", biology: "It's alive!", chemistry: "Boom!", computer_science: "Beep boop!", administration: "So organised!" },
  },
  subjectLevel: {
    icons: { advanced_higher: "Rocket", higher: "TrendingUp", national_5: "Sprout", other: "Shapes" },
    says: { advanced_higher: "Big brain!", higher: "Let's climb!", national_5: "Great choice!", other: "No problem!" },
  },
  milestone: {
    icons: { test: "ClipboardList", practice_exam: "PencilLine", final_exam: "Flag", assignment: "FileText", keep_up: "Coffee", something_other: "Shapes" },
    says: { test: "We've got this!", practice_exam: "Good practice!", final_exam: "The big one!", assignment: "Let's nail it!", keep_up: "Staying ahead!", something_other: "All good!" },
  },
  goal: {
    icons: { pass: "CircleCheck", target_grade: "Target", confidence: "ShieldCheck", consistency: "CalendarCheck" },
    says: { pass: "You will!", target_grade: "Aim high!", confidence: "You'll be ready!", consistency: "No more cramming!" },
  },
  target_grade: {
    icons: { a: "Trophy", b: "Star", c: "ThumbsUp", d: "CircleCheck", none: "Smile" },
    says: { a: "Top marks!", b: "Great goal!", c: "Let's get it!", d: "You will!", none: "Just for fun!" },
  },
  motivation: {
    icons: { future: "GraduationCap", proud: "Star", family: "House", potential: "Rocket", stress: "Wind", improvement: "TrendingUp" },
    says: { future: "Dream big!", proud: "Love that!", family: "So sweet!", potential: "Sky's the limit!", stress: "Deep breath!", improvement: "Level up!" },
  },
  studyBlocker: {
    sub: "Pick the one that sounds like you.",
    icons: { starting: "Compass", recall: "RotateCcw", application: "CircleQuestionMark", procrastination: "Clock", challenge: "Zap", exploring: "Eye" },
    says: { starting: "I'll show you!", recall: "I'll remind you!", application: "We can fix that!", procrastination: "Let's start now!", challenge: "Challenge on!", exploring: "Look around!" },
  },
  confidence: {
    sub: "Be honest, I won't tell anyone.",
    icons: { need_help: "LifeBuoy", can_start: "Footprints", confident: "Flame" },
    says: { need_help: "I've got you!", can_start: "That's the spirit!", confident: "Let's go!" },
  },
  studyDays: { sub: "Pick as many as you like.", layout: "tiles" },
  sessionMinutes: { layout: "tiles", says: { 30: "Short and sharp!", 60: "Perfect!", 120: "Solid!", 180: "Strong!", 240: "Wow!", 300: "You machine!" } },
  activity: { icons: { quiz: "Zap", study_plan: "CalendarDays" }, says: { quiz: "Quiz time!", study_plan: "Let's plan!" } },
  topic: { says: { plan: "Here it comes!" } },
};

/** The book's own words on a question they get to without picking something, such as going back. */
const hello: Record<string, string> = {
  welcome: "Nice to meet you!", studentType: "Tell me about you!", course: "Ooh, what is it?", subject: "I can help!", subjectLevel: "Step by step!",
  milestone: "What's the plan?", goal: "Dream big!", target_grade: "Aim high!", motivation: "Tell me why!", studyBlocker: "We can fix that!",
  confidence: "No pressure!", studyDays: "Pick your days!", sessionMinutes: "Tick tock!", activity: "Nearly done!", topic: "Last one!",
};

type Answer = string | string[] | null | undefined;

export const lookOf = (id: string): Look => looks[id] ?? {};
export const helloOf = (id: string) => hello[id] ?? "Hey there!";

/** What the book says after an answer. */
export function replyTo(id: string, answer: Answer): string {
  if (id === "studyDays") {
    const days = Array.isArray(answer) ? answer.length : 0;
    return days === 0 ? "Pick your days!" : days === 1 ? "One day, nice!" : days < 5 ? `${days} days, nice!` : days < 7 ? `Wow, ${days} days!` : "Every day? Wow!";
  }
  return looks[id]?.says?.[`${answer}`] ?? (id === "course" ? "Sounds great!" : id === "subject" ? "Got it!" : "Good pick!");
}

const { looks: tile } = cues;
const uniGrades: Record<string, string> = { a: "1st", b: "2:1", c: "2:2", d: "Pass" };

/** What the book does on a question, and the picture beside it. Some pictures show the answer. */
export function sceneOf(id: string, answers: Record<string, Answer>): Scene {
  const answer = answers[id];
  switch (id) {
    case "welcome": return { mood: "wave", cue: cues.sparkle };
    case "studentType": return { mood: "point", cue: cues.card };
    case "course": return { mood: "think", cue: cues.cap };
    case "subject": return { mood: "point", cue: cues.book };
    case "subjectLevel": return { mood: "proud", cue: cues.steps };
    case "milestone": return { mood: "focus", cue: cues.paper };
    case "goal": return { mood: "ready", cue: cues.target };
    case "target_grade": {
      const grade = !answer || answer === "none" ? "A+" : answers.studentType === "university" ? uniGrades[`${answer}`] ?? "A+" : answer === "d" ? "Pass" : `${answer}`.toUpperCase();
      return { mood: "proud", cue: cues.text(grade, tile.yellow) };
    }
    case "motivation": return { mood: "love", cue: cues.heart };
    case "studyBlocker": return { mood: "shrug", cue: cues.question };
    case "confidence": return { mood: "proud", cue: cues.dumbbell };
    case "studyDays": return { mood: "ready", cue: cues.calendar(Array.isArray(answer) ? answer.length : 0) };
    case "sessionMinutes": return { mood: "patient", cue: cues.timer };
    case "activity": return { mood: "ready", cue: cues.rocket };
    case "topic": return answers.activity === "quiz" ? { mood: "think", cue: cues.bulb } : { mood: "cheer", cue: cues.tick };
    default: return { mood: "wave", cue: cues.sparkle };
  }
}

/** The screens after the questions. */
export const laterScenes = {
  making: { mood: "focus", cue: cues.paper },
  quiz: { mood: "think", cue: cues.bulb },
  right: { mood: "cheer", cue: cues.tick },
  wrong: { mood: "love", cue: cues.heart },
  surprise: { mood: "ready", cue: cues.sparkle },
  points: { mood: "cheer", cue: cues.text("+300", tile.yellow) },
  reveal: { mood: "think", cue: cues.lens },
  paywall: { mood: "cheer", cue: cues.rocket },
} satisfies Record<string, Scene>;

/** The book on the Study DNA page, by the study personality's animation name. */
export function personalityScene(animation: string): Scene {
  const scenes: Record<string, Scene> = {
    challenge: { mood: "proud", cue: cues.dumbbell }, recall: { mood: "think", cue: cues.bulb }, application: { mood: "focus", cue: cues.pencil },
    procrastination: { mood: "patient", cue: cues.timer }, exploring: { mood: "point", cue: cues.lens },
  };
  return scenes[animation] ?? { mood: "cheer", cue: cues.sparkle };
}

/**
 * How the book holds itself in each mood, in degrees. `sway` is how far each part moves either
 * side of that, `rate` how many times it does so per loop. Positive raises the left arm and
 * lowers the right one.
 */
export type Pose = { left: number; leftSway: number; shoulder: number; elbow: number; elbowSway: number; rate: 1 | 2 | 3; lean: number; bounce: number; lookX: number; lookY: number; face: Face };
export type Face = "happy" | "think" | "focus" | "unsure" | "soft";

export const poses: Record<Mood, Pose> = {
  wave: { left: 0, leftSway: 8, shoulder: 0, elbow: 0, elbowSway: 23, rate: 2, lean: -1, bounce: 0, lookX: 0, lookY: 0, face: "happy" },
  point: { left: 8, leftSway: 6, shoulder: -14, elbow: 12, elbowSway: 7, rate: 2, lean: 2, bounce: 0, lookX: 1.5, lookY: -1, face: "happy" },
  think: { left: -12, leftSway: 5, shoulder: 34, elbow: -88, elbowSway: 7, rate: 2, lean: -3, bounce: 0, lookX: 2.5, lookY: -2.5, face: "think" },
  focus: { left: -8, leftSway: 6, shoulder: 26, elbow: -46, elbowSway: 9, rate: 3, lean: 2, bounce: 0, lookX: 1, lookY: 1, face: "focus" },
  proud: { left: 10, leftSway: 9, shoulder: -10, elbow: -6, elbowSway: 9, rate: 2, lean: 0, bounce: 2, lookX: 0, lookY: 0, face: "happy" },
  shrug: { left: -2, leftSway: 9, shoulder: 8, elbow: 30, elbowSway: 9, rate: 1, lean: -2, bounce: 0, lookX: -1.5, lookY: 0, face: "unsure" },
  love: { left: -18, leftSway: 5, shoulder: 42, elbow: -84, elbowSway: 5, rate: 1, lean: 1, bounce: 0, lookX: 0, lookY: 1, face: "soft" },
  cheer: { left: 12, leftSway: 17, shoulder: -22, elbow: 16, elbowSway: 15, rate: 3, lean: 0, bounce: 5, lookX: 0, lookY: -1, face: "happy" },
  patient: { left: -14, leftSway: 4, shoulder: 30, elbow: -14, elbowSway: 7, rate: 2, lean: 2, bounce: 0, lookX: 3, lookY: -2, face: "soft" },
  ready: { left: 6, leftSway: 8, shoulder: -4, elbow: 2, elbowSway: 8, rate: 2, lean: 0, bounce: 3, lookX: 0, lookY: 0, face: "happy" },
};

/** The happy face is the one from the welcome screen. The others have open eyes, brows and a line for a mouth. */
export const faces: Record<Exclude<Face, "happy">, { brows: string; mouth: string }> = {
  think: { brows: "M65 85Q70 82 75 84M92 80Q98 76 104 81", mouth: "M80 115Q87 117 92 111" },
  focus: { brows: "M65 83Q70 82 75 85M93 83Q98 79 103 80", mouth: "M77 111Q86 119 95 109" },
  unsure: { brows: "M64 87Q69 82 75 83M92 80Q99 78 104 83", mouth: "M78 115Q82 110 86 113T94 111" },
  soft: { brows: "M65 86Q70 83 75 85M93 82Q98 79 103 82", mouth: "M76 109Q86 121 96 107" },
};
/** Where the open eyes are. */
export const pupils: [number, number][] = [[70, 97], [98, 94]];
