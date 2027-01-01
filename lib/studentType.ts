/** Everyone who isn't a high school student: university, college and independent. False when we don't know. */
export const isPastSchool = (studentType?: string | null) => !!studentType && studentType !== "school";

type Saved = { studentType?: unknown; subject?: unknown; subjectLevel?: unknown; course?: unknown };

// Until December 2026 everyone picked one of these in onboarding, so older accounts still have them saved.
const schoolAnswers = [
   "math", "english", "physics", "biology", "chemistry", "computer_science", "administration",
   "advanced_higher", "higher", "national_5", "other",
];

const typed = (value: unknown) => typeof value === "string" && !schoolAnswers.includes(value) ? value : "";

/**
 * Tidies something typed in onboarding. The module becomes a subject with its own page, so signs that break
 * a link are taken out. The capital also keeps "Math" apart from the old "math" answer.
 */
export function tidyAnswer (value: unknown) {
   const text = String(value ?? "").replace(/#/g, " Sharp").replace(/[/\\?%]/g, " ").replace(/\s+/g, " ").trim().slice(0, 50);
   return text.charAt(0).toUpperCase() + text.slice(1);
}

/** The module or topic someone past high school typed in onboarding. Empty for everyone else. */
export const moduleOf = (saved?: Saved | null) =>
   isPastSchool(saved?.studentType as string) ? typed(saved?.subject) : "";

/** What someone past high school studies, such as Nursing. It's saved where school students have their level. */
export const courseOf = (saved?: Saved | null) =>
   isPastSchool(saved?.studentType as string) ? typed(saved?.course) || typed(saved?.subjectLevel) : "";
