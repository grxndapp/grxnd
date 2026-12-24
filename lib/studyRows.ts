import { notesTable, quizzesTable } from "@/db/schemas";

// Quizzes and notes without their full content (quiz_json and note_json), which can be thousands of
// words each. Lists only need the names, scores and dates, so they load much faster this way.

export const quizSummaryColumns = {
   quizId: quizzesTable.quizId,
   noteid: quizzesTable.noteid,
   userid: quizzesTable.userid,
   subjectLevel: quizzesTable.subjectLevel,
   subject: quizzesTable.subject,
   topic: quizzesTable.topic,
   score: quizzesTable.score,
   scorePercentage: quizzesTable.scorePercentage,
   scorePoints: quizzesTable.scorePoints,
   createdAt: quizzesTable.createdAt,
};

export const noteSummaryColumns = {
   id: notesTable.id,
   userid: notesTable.userid,
   noteName: notesTable.noteName,
   folderCodeName: notesTable.folderCodeName,
   noteid: notesTable.noteid,
   noteType: notesTable.noteType,
   createdAt: notesTable.createdAt,
};

/** Stands in for note_json where the note's title isn't used, e.g. listing the Backpack's subjects. */
export const NO_NOTE_CONTENT = JSON.stringify({ title: "" });

/** Keeps only the title of a note's content. */
export function noteTitleOnly (noteJson: string) {
   try {
      return JSON.stringify({ title: JSON.parse(noteJson).title ?? "" });
   } catch {
      return NO_NOTE_CONTENT;
   }
}
