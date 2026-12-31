import { NewStudyPlan, StudyPlan } from "@/types/global2";
import { gradeOf } from "./studyEngine";

export const weekdays: Record<string, number> = {
   sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6
};

export function getStudyDays(days: string[]) {
   if (days.includes("flexible")) {
      return [1, 3, 5];
   }
   const selectedDays = days.map(day => weekdays[day]).filter(day => day !== undefined);
   return [...new Set(selectedDays)].sort((a, b) => a - b);
}

/** A session is 3 hours at most. */
export const MAX_SESSION_MINUTES = 180;

/** The target grade is only sent when it's being changed. */
export type StudySchedule = { days: number[]; minutes: number; targetGrade?: string };

/** The schedule ready to save, or null if it isn't a valid one. Days are 0 (Sunday) to 6. */
export function cleanSchedule ({ days, minutes, targetGrade }: StudySchedule): StudySchedule | null {
   if (!Array.isArray(days) || !days.length || days.some(day => !Number.isInteger(day) || day < 0 || day > 6)) return null;
   if (!Number.isInteger(minutes) || minutes < 5) return null;
   const grade = gradeOf(targetGrade)?.toLowerCase();
   return {
      days: [...new Set(days)].sort((a, b) => a - b), minutes: Math.min(minutes, MAX_SESSION_MINUTES),
      ...(grade ? { targetGrade: grade } : {}),
   };
}

const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** "Mon, Wed, Fri", starting from Monday. */
export function formatStudyDays (days: number[]) {
   return [...days].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map(day => dayNames[day]).join(", ");
}

export function getSessionMinutes(answers: any) {
   const minutes = Number(answers.sessionMinutes);
   if (!Number.isInteger(minutes) || minutes < 5) {
      throw new Error("Invalid study duration");
   }
   // Onboarding also offers 4 and 5+ hours.
   return Math.min(minutes, MAX_SESSION_MINUTES);
}

type BuildFirstStudyPlanParams = {
   userid: string;
   answers: Omit<UserOnboardingAnswers, "id" | "userid" | "createdAt" | "updatedAt" | "topic" | "quiz" | "activity" | "subject" | "subjectLevel"> & {
      subjectFullName: string;
      isDefaultSubject: boolean;
   };
   examDate?: Date | null;
}

export function buildFirstStudyPlan ({ userid, answers, examDate }: BuildFirstStudyPlanParams): NewStudyPlan {
   const days = getStudyDays(answers.studyDays);
   if (!days.length) throw new Error("No study days selected");

   const today = new Date();
   if (examDate && examDate.getTime() <= today.getTime()) throw new Error("Exam date must be in the future");

   return {
      userid,
      subjectInformation: answers.subjectFullName,
      subjectType: answers.isDefaultSubject ? "default" : "custom",
      selectedIds: null,
      days,
      studyTime: "17:00",
      minutes: getSessionMinutes(answers),
      pace: "normal",
      blocker: answers.studyBlocker ?? null,
      targetGrade: gradeOf(answers.targetGrade)?.toLowerCase() ?? null,
      startDate: today.toDateString(),
      examDate: examDate?.toDateString() ?? null,
      reconcileFrom: today.toDateString(),
      active: true,
   };
}

export function getDashboardMode (hasMaterials: boolean, activePlans: any[]) {
   if (activePlans.length > 0) return "planned";
   if (hasMaterials) return "activity";
   return "empty";
}

export function pastExamDay (plan: Pick<StudyPlan, "active" | "days" | "startDate" | "examDate">, today: string): boolean {
   return (plan.examDate && today > plan.examDate) ? true : false;
}

export function isStudyDay(plan: Pick<StudyPlan, "active" | "days" | "startDate" | "examDate">, today: string): boolean {
   // All three dates use YYYY-MM-DD, matching your Drizzle date columns.
   if (!plan.active) return false;
   if (today < plan.startDate) return false;
   // The exam day itself is for the exam.
   if (plan.examDate && today >= plan.examDate) return false;

   // 'today' already represents the student's local calendar date.
   // UTC here keeps the weekday calculation independent of the server timezone.
   const weekday = new Date(`${today}T00:00:00Z`).getUTCDay();

   return plan.days.includes(weekday);
}

export function isExamToday(examDate: string | null | undefined, today: string): boolean {
   return examDate === today;
}