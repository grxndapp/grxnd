import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { flashcardsTable, notesTable, quizzesTable, studySessionsTable } from "@/db/schemas";
import { StudyPlan, StudySession } from "@/types/global2";
import { noteSourcesQn } from "@/utils/backpack";
import { PlanTopic } from "@/utils/buildStudySession";
import { passMarkFor, QuizResult, topicKey, topicProgress } from "@/utils/studyEngine";
import { fullSubjectBreakDown, retrieveSubjectTopic } from "@/utils/subjects";

// Server only, NOT "use server": it trusts the userid it is given.
// Mastery isn't stored anywhere. It's worked out from the student's saved quizzes each time, so it can't drift
// from their real results, quizzes taken outside a plan count, and so do ones from before mastery existed.

const londonDay = new Intl.DateTimeFormat("sv-SE", {
   timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit",
});
export const londonToday = () => londonDay.format(new Date());
export const toLondonDay = (date: Date | string) => londonDay.format(new Date(date));

export type StudyMaterials = Awaited<ReturnType<typeof loadStudyMaterials>>;

/** Everything the student has made, without the quiz questions and flashcards themselves, which are large. */
export async function loadStudyMaterials (userid: string) {
   const [quizzes, notes, flashcards] = await Promise.all([
      db.select({
            subject: quizzesTable.subject, subjectLevel: quizzesTable.subjectLevel, topic: quizzesTable.topic,
            noteid: quizzesTable.noteid, scorePercentage: quizzesTable.scorePercentage, createdAt: quizzesTable.createdAt,
         })
         .from(quizzesTable).where(eq(quizzesTable.userid, userid)).orderBy(desc(quizzesTable.createdAt)),
      db.select({ noteid: notesTable.noteid, folderCodeName: notesTable.folderCodeName, noteJson: notesTable.noteJson })
         .from(notesTable).where(eq(notesTable.userid, userid)).orderBy(desc(notesTable.createdAt)),
      db.select({
            flashcardId: flashcardsTable.flashcardId, noteid: flashcardsTable.noteid,
            topic: flashcardsTable.topic, subjectInformation: flashcardsTable.subjectInformation,
         })
         .from(flashcardsTable).where(eq(flashcardsTable.userid, userid)).orderBy(desc(flashcardsTable.createdAt)),
   ]);
   return { quizzes, notes, flashcards };
}

function noteTitle (noteJson: string): string {
   try { return JSON.parse(noteJson).title ?? ""; } catch { return ""; }
}

/** The curriculum's topics for a school subject. For any other subject, each of the student's notes is a topic. */
function planSources (plan: StudyPlan, notes: StudyMaterials["notes"]): { id: string; name: string }[] {
   const subjectKey = topicKey(plan.subjectInformation);
   if (!subjectKey) return [];

   if (plan.subjectType === "default") {
      const { subjectLevel, subject } = fullSubjectBreakDown(subjectKey);
      return (retrieveSubjectTopic(subjectLevel, subject) ?? [])
         .map(topic => ({ id: `${subjectKey}/${topicKey(topic)}`, name: topic.trim() }));
   }
   return noteSourcesQn(notes as unknown as Note[], subjectKey)
      .map((note: { noteid: string; topic: string }) => ({ id: note.noteid, name: note.topic }));
}

/** The plan's topics, with how the student is doing on each and what they already have for it. */
export function planTopics (plan: StudyPlan, { quizzes, notes, flashcards }: StudyMaterials, sessions: Pick<StudySession, "tasks">[]): PlanTopic[] {
   const subject = topicKey(plan.subjectInformation);
   const passMark = passMarkFor(plan.targetGrade);
   const push = <T,>(map: Map<string, T[]>, key: string | null, value: T) => {
      if (key) map.set(key, [...(map.get(key) ?? []), value]);
   };

   // Quizzes made from a note belong to that note. The rest are matched by their topic's name.
   const byNote = new Map<string, QuizResult[]>();
   const byTopic = new Map<string, QuizResult[]>();
   for (const quiz of quizzes) {
      if (quiz.scorePercentage === null || !quiz.createdAt) continue;
      if (topicKey(`${quiz.subjectLevel ?? ""} ${quiz.subject ?? ""}`) !== subject) continue;
      const result = { score: Math.min(100, Math.max(0, quiz.scorePercentage)), day: toLondonDay(quiz.createdAt), at: +new Date(quiz.createdAt) };
      if (quiz.noteid && plan.subjectType === "custom") push(byNote, quiz.noteid, result);
      else push(byTopic, topicKey(quiz.topic), result);
   }

   const noteByTopic = new Map<string, string>();
   if (plan.subjectType === "default") {
      for (const note of notes) {
         const key = topicKey(noteTitle(note.noteJson));
         if (note.noteid && topicKey(note.folderCodeName) === subject && !noteByTopic.has(key)) noteByTopic.set(key, note.noteid);
      }
   }
   const cards = flashcards.filter(deck => topicKey(deck.subjectInformation) === subject);
   const checked = new Set(sessions.flatMap(session => session.tasks.filter(task => task.purpose === "check").map(task => task.source.id)));

   const sources = planSources(plan, notes);
   const names = new Map<string, number>();
   for (const source of sources) names.set(topicKey(source.name), (names.get(topicKey(source.name)) ?? 0) + 1);

   return sources.map(source => {
      const name = topicKey(source.name);
      const custom = plan.subjectType === "custom";
      const results = [
         ...(byNote.get(source.id) ?? []),
         // Two notes can share a title, and then a quiz known only by its title could be about either.
         ...(names.get(name) === 1 ? byTopic.get(name) ?? [] : []),
      ];
      return {
         ...source,
         progress: topicProgress(results, passMark),
         noteId: custom ? source.id : noteByTopic.get(name),
         flashcardId: cards.find(deck => custom ? deck.noteid === source.id : !deck.noteid && topicKey(deck.topic) === name)?.flashcardId,
         checked: checked.has(source.id),
      };
   });
}

/** One of the user's own quizzes. */
export async function findQuiz (userid: string, quizId: string) {
   const [quiz] = await db.select().from(quizzesTable)
      .where(and(eq(quizzesTable.userid, userid), eq(quizzesTable.quizId, quizId))).limit(1);
   return quiz ?? null;
}
