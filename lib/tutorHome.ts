// What Grxnd Tutor's home page says: the tools, the book's greeting and how the diary is grouped.
// Keep this file the same in the app and on the website.
import type { Mood } from "./onboardingScenes";
import { cues, type Cue } from "./studyCues";

export type TutorTool = "solve" | "essay" | "lab";
export type ToolCard = {
  id: TutorTool | "exam";
  name: string;
  /** Under the name on its card. */
  sub: string;
  /** Icon colour and the soft colour behind it. */
  tone: [string, string];
  /** What the book says and does once it's opened. */
  says: string;
  mood: Mood;
  cue: Cue;
  soon?: boolean;
};

export const toolCards: ToolCard[] = [
  { id: "solve", name: "Solve a question", sub: "See every step", tone: ["#1121ff", "#e6e8ff"], says: "Show me!", mood: "point", cue: cues.bulb },
  { id: "essay", name: "Grade my essay", sub: "Get a grade and tips", tone: ["#d65f06", "#ffeedd"], says: "I love reading!", mood: "focus", cue: cues.pencil },
  { id: "lab", name: "Grade my lab report", sub: "See what to improve", tone: ["#128a58", "#ddf7eb"], says: "Science time!", mood: "ready", cue: cues.paper },
  { id: "exam", name: "Exam creator", sub: "Real exam questions", tone: ["#6a3fd6", "#eee7ff"], says: "Coming soon!", mood: "cheer", cue: cues.rocket, soon: true },
];

export const toolOf = (id: ToolCard["id"]) => toolCards.find((tool) => tool.id === id)!;

/** One thing the tutor did for them. */
export type DiaryEntry = {
  id: string;
  kind: TutorTool;
  title: string;
  /** 0 to 100, for anything that was marked. */
  score: number | null;
  createdAt: string;
};

/** What each entry is, under its title. */
export const entryNames: Record<TutorTool, string> = { solve: "Question solved", essay: "Essay graded", lab: "Lab report graded" };

const DAY = 86_400_000;
const startOfDay = (time: number) => new Date(time).setHours(0, 0, 0, 0);

/** The entries under "Today", "Yesterday", "Monday" and then dates, newest first. */
export function diaryDays(entries: DiaryEntry[], now: number) {
  const days: { name: string; entries: DiaryEntry[] }[] = [];
  for (const entry of entries) {
    const time = Date.parse(entry.createdAt);
    const ago = Math.round((startOfDay(now) - startOfDay(time)) / DAY);
    const name = ago <= 0 ? "Today" : ago === 1 ? "Yesterday"
      : new Intl.DateTimeFormat("en-GB", ago < 7 ? { weekday: "long" } : { day: "numeric", month: "long", year: new Date(time).getFullYear() === new Date(now).getFullYear() ? undefined : "numeric" }).format(new Date(time));
    const last = days[days.length - 1];
    if (last?.name === name) last.entries.push(entry);
    else days.push({ name, entries: [entry] });
  }
  return days;
}

type Known = {
  /** Their next exam. */
  exam: { subject: string; days: number } | null;
  /** There's something left in today's study plan. */
  hasTask: boolean;
  entries: DiaryEntry[];
  now: number;
};

/** What the tutor opens with. It uses what it knows about them, most useful first. */
export function tutorGreeting({ exam, hasTask, entries, now }: Known): { says: string; note: string; mood: Mood; cue: Cue } {
  if (exam && exam.days === 0) return { says: "You've got this!", note: `It's your ${exam.subject} exam today. Good luck!`, mood: "cheer", cue: cues.heart };
  if (exam && exam.days <= 21) {
    const when = exam.days === 1 ? "tomorrow" : `in ${exam.days} days`;
    return { says: "Let's get ready!", note: `Your ${exam.subject} exam is ${when}. ${hasTask ? "Here's what to do next." : "Pick a topic and we'll go over it."}`, mood: "ready", cue: cues.target };
  }
  if (hasTask) return { says: "Ready when you are!", note: "I've got today's work ready for you.", mood: "point", cue: cues.book };
  const latest = entries[0];
  if (latest && now - Date.parse(latest.createdAt) < 7 * DAY && latest.score !== null) {
    if (latest.score < 60) return { says: "Let's fix that!", note: `${latest.title} was tricky last time. Show me the part you're stuck on.`, mood: "love", cue: cues.heart };
    if (latest.score >= 80) return { says: "Proud of you!", note: `You got ${latest.score}% on ${latest.title}. What's next?`, mood: "proud", cue: cues.tick };
  }
  return { says: "Hey there!", note: "Stuck on something? Show me and we'll work it out together.", mood: "wave", cue: cues.sparkle };
}

/** The nearest exam that hasn't been yet, counted in days from today (YYYY-MM-DD). */
export function nextExam(plans: { subject: string; examDate: string | null }[], today: string) {
  const left = plans.flatMap(({ subject, examDate }) => {
    const days = examDate ? Math.round((Date.parse(examDate.slice(0, 10)) - Date.parse(today)) / DAY) : -1;
    return days >= 0 ? [{ subject, days }] : [];
  });
  return left.sort((a, b) => a.days - b.days)[0] ?? null;
}
