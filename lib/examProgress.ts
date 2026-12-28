import { and, desc, eq, isNull, or } from "drizzle-orm";
import { createExamReadyScore, topicKey } from "@/app/exam-ready-score/examReadyScoreCalculator";
import { db } from "@/db";
import { notesTable, quizzesTable } from "@/db/schemas";
import { StudyPlan } from "@/types/global2";
import { fullSubjectBreakDown, isAmongstDefaultSubjects, retrieveSubjectTopic } from "@/utils/subjects";

type TargetGrade = Parameters<typeof createExamReadyScore>[2];
type ProgressQuiz = Pick<SavedQuiz, "topic" | "scorePercentage" | "createdAt">;

/** A, B or C. Plans without a target grade aim for a C, as the plan page's "Target met" does. */
function targetGradeOf (plan: Pick<StudyPlan, "targetGrade">): TargetGrade {
   const grade = plan.targetGrade?.trim().toUpperCase();
   return grade === "A" || grade === "B" ? grade : "C";
}

/** The curriculum's topics for a school subject. Empty for every other subject. */
function curriculumTopics (subjectName: string) {
   const { subjectLevel, subject } = fullSubjectBreakDown(subjectName);
   return subjectLevel && isAmongstDefaultSubjects(subjectName) ? retrieveSubjectTopic(subjectLevel, subject) ?? [] : [];
}

/**
 * The Exam Ready Score for a study plan. School subjects are scored on their curriculum topics. Other
 * subjects have no curriculum, so they're scored on the student's own notes and quizzes.
 * Null when the plan has no exam to come, or nothing to be scored on yet.
 */
export function examProgress (plan: Pick<StudyPlan, "subjectInformation" | "targetGrade" | "examDate">, quizzes: ProgressQuiz[], noteTitles: string[], today: string) {
   if (!plan.examDate || plan.examDate < today) return null;

   const subjectName = plan.subjectInformation?.trim() ?? "";
   const { subjectLevel, subject } = fullSubjectBreakDown(subjectName);
   const curriculum = curriculumTopics(subjectName);
   const isCurriculum = curriculum.length > 0;

   const topics = new Map<string, string>();
   for (const topic of isCurriculum ? curriculum : [...noteTitles, ...quizzes.map(quiz => quiz.topic)]) {
      const key = topicKey(topic);
      if (key && !topics.has(key)) topics.set(key, topic.trim());
   }
   if (!topics.size) return null;

   // With no level, the calculator uses the topics it's given instead of looking for a curriculum.
   const level = isCurriculum ? subjectLevel : "";
   const name = isCurriculum ? subject : subjectName;
   const rows = quizzes.map(quiz => ({ ...quiz, subjectLevel: level, subject: name })) as SavedQuiz[];

   const { overall, quizTarget, plan: studyAdvice, stats } =
      createExamReadyScore(level, name, targetGradeOf(plan), new Date(plan.examDate), rows, [...topics.values()]);

   return {
      score: overall.score,
      status: overall.status,
      currentAverage: quizTarget.currentAverage,
      averageNeeded: quizTarget.averageNeeded,
      topicsCovered: stats.topicsCovered,
      totalTopics: stats.totalTopics,
      quizzesPerWeek: studyAdvice.quizzesPerWeek,
      quizzesNeeded: studyAdvice.totalQuizzesNeeded,
      strongestTopics: stats.strongestTopics.map(topic => topic.topic),
      focusTopics: studyAdvice.focusTopics,
   };
}

export type ExamProgress = NonNullable<ReturnType<typeof examProgress>>;

const londonToday = () => new Intl.DateTimeFormat("sv-SE", {
   timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit",
}).format(new Date());

function noteTitle (noteJson: string): string {
   try { return JSON.parse(noteJson).title ?? ""; } catch { return ""; }
}

/** Server only, NOT "use server": the plan must belong to this user. Never stops the plan page loading. */
export async function loadExamProgress (userid: string, plan: StudyPlan): Promise<ExamProgress | null> {
   const today = londonToday();
   if (!plan.examDate || plan.examDate < today || !plan.subjectInformation) return null;

   try {
      const { subjectLevel, subject } = fullSubjectBreakDown(plan.subjectInformation);
      const [quizzes, notes] = await Promise.all([
         db.select({
               topic: quizzesTable.topic, scorePercentage: quizzesTable.scorePercentage, createdAt: quizzesTable.createdAt,
            })
            .from(quizzesTable).where(and(
               eq(quizzesTable.userid, userid),
               eq(quizzesTable.subject, subject),
               subjectLevel ? eq(quizzesTable.subjectLevel, subjectLevel) : or(eq(quizzesTable.subjectLevel, ""), isNull(quizzesTable.subjectLevel)),
            )).orderBy(desc(quizzesTable.createdAt)),
         curriculumTopics(plan.subjectInformation).length ? [] : db.select({ noteJson: notesTable.noteJson })
            .from(notesTable).where(and(
               eq(notesTable.userid, userid),
               eq(notesTable.folderCodeName, plan.subjectInformation.trim().toLowerCase()),
            )).orderBy(desc(notesTable.createdAt)),
      ]);
      return examProgress(plan, quizzes as ProgressQuiz[], notes.map(note => noteTitle(note.noteJson)), today);
   } catch (err) {
      console.error("Could not work out exam progress for plan", plan.planId, err);
      return null;
   }
}
