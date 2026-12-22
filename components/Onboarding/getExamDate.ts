type ExamLevel = "national_5" | "higher" | "advanced_higher";

type ExamSubject =
   | "math"
   | "english"
   | "chemistry"
   | "physics"
   | "biology"
   | "computer_science"
   | "administration";

type ExamTimetable = Record<
   ExamSubject,
   Record<ExamLevel, string | null>
>;

type ExamAnswers = {
   studentType?: unknown;
   subject?: unknown;
   subjectLevel?: unknown;
};

// Qualifications Scotland 2027 Exam Timetable
// Version 03 - December 2026
const examDates2027: ExamTimetable = {
   math: {
      national_5: "2027-05-14",
      higher: "2027-05-14",
      advanced_higher: "2027-05-17",
   },
   english: {
      national_5: "2027-05-10",
      higher: "2027-05-07",
      advanced_higher: "2027-05-10",
   },
   chemistry: {
      national_5: "2027-05-21",
      higher: "2027-05-21",
      advanced_higher: "2027-05-21",
   },
   physics: {
      national_5: "2027-05-04",
      higher: "2027-05-04",
      advanced_higher: "2027-05-04",
   },
   biology: {
      national_5: "2027-05-12",
      higher: "2027-05-12",
      advanced_higher: "2027-05-12",
   },
   computer_science: {
      national_5: "2027-05-27",
      higher: "2027-05-27",
      advanced_higher: "2027-05-27",
   },
   administration: {
      national_5: "2027-04-27",
      higher: "2027-04-27",
      advanced_higher: null,
   },
};

export function getExamDate(answers: ExamAnswers): string | null {
   const { studentType, subject, subjectLevel } = answers;

   // Only high school students
   if (studentType !== "school") return null;

   // Validate answers
   if (
      typeof subject !== "string" ||
      typeof subjectLevel !== "string"
   ) return null;

   // Check subject exists
   if (!Object.hasOwn(examDates2027, subject)) return null;

   const dates = examDates2027[subject as ExamSubject];

   // Check qualification level exists
   if (!Object.hasOwn(dates, subjectLevel)) return null;

   return dates[subjectLevel as ExamLevel] ?? null;
}