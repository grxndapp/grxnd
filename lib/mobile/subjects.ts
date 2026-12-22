import { titleCase } from "@/lib/str";
import {
   customSubjectToBoldColor, customSubjectToPastelColor, fullSubjectBreakDown,
   isAmongstDefaultSubjects, subjectColors, subjectPastelBgColors,
} from "@/utils/subjects";
import { getSubjectPageUrl } from "@/app/subject/[level]/[subjectName]/helper";

/**
 * Server-safe copy of the data parts of subjectCombinator()
 * (app/subject/[level]/[subjectName]/clientHelper.ts). That file is "use client",
 * so a route handler can't call it. Icons are left to the app.
 */
export function subjectInfo (subject: string, subjectLevel: string) {
   const subjectFullName = titleCase(`${subjectLevel} ${subject}`.trim());
   const isDefaultSubject = isAmongstDefaultSubjects(subjectFullName);
   const color = subjectLevel ? subjectColors[titleCase(subject)] : customSubjectToBoldColor(titleCase(subject));
   const pastelColor = subjectLevel ? subjectPastelBgColors[titleCase(subject)] : customSubjectToPastelColor(titleCase(subject));

   return {
      subject: titleCase(subject).trim(),
      subjectLevel: titleCase(subjectLevel).trim(),
      subjectFullName,
      subjectKey: isDefaultSubject ? titleCase(subject).trim() : null,
      isDefaultSubject,
      color: color ?? null,
      pastelColor: pastelColor ?? null,
      subjectPageUrl: getSubjectPageUrl(subject, subjectLevel),
   };
}

export function subjectInfoFromFullName (fullName: string) {
   const { subject, subjectLevel } = fullSubjectBreakDown(fullName);
   return subjectInfo(subject, subjectLevel);
}

/** Same as lastStudyActivity() in utils/backpack.ts. */
export function lastStudyActivity (subjectRaw: string, quizzes: QuizT[], notes: Note[]) {
   const fullBd = fullSubjectBreakDown(subjectRaw);
   const info = subjectInfo(fullBd.subject, fullBd.subjectLevel);

   const activities = [
      ...quizzes
         .filter(quiz => quiz.subject === fullBd.subject && quiz.subjectLevel === fullBd.subjectLevel)
         .map(quiz => ({ id: quiz.quizId, type: "quiz" as const, percentage: quiz.scorePercentage, createdAt: new Date(quiz.createdAt) })),
      ...notes
         .filter(note => note.folderCodeName === info.subjectFullName.toLowerCase())
         .map(note => ({ id: note.noteid, type: "note" as const, percentage: undefined, createdAt: new Date(note.createdAt) })),
   ];

   const latest = activities.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
   return latest ? { ...latest, createdAt: latest.createdAt.toISOString() } : null;
}
