"use server"
import { dalDbOperation, dalRequireAuth, dalRequireSubscribedAuth } from "@/dal/helpers"
import { db } from "@/db"
import { notesTable, studyPlansTable, studySessionsTable, subjectFoldersTable } from "@/db/schemas"
import { uuid } from "@/utils/uuid"
import { and, eq, exists, inArray, sql } from "drizzle-orm"
import { studyPagesChanged } from "@/lib/studyPagesChanged"
import { recordStudyStreak } from "./studyStreak"

export async function addNoteToBackpack (noteInfo: NoteMaker, subject: string, noteType?: Note['noteType']) {
   const result = await dalRequireAuth((user) => 
      dalDbOperation(async () => {
         const res = await db.insert(notesTable).values({
            userid: user.userid,
            noteid: uuid(),
            folderCodeName: `${subject.toLowerCase()}`.trim(),
            noteJson: JSON.stringify(noteInfo),
            noteType: noteType ?? "summary"
         }).returning({
            noteid: notesTable.noteid
         });
         return res[0].noteid!;
      })
   );
   
   await recordStudyStreak();
   studyPagesChanged();

   return result.success ? result.data : false;
}

export async function addNoteToFolder (noteInfo: NoteMaker, folderCodeName: string, noteType?: Note['noteType']) {
   const result = await dalRequireAuth((user) => 
      dalDbOperation(async () => {
         const res = await db.insert(notesTable).values({
            userid: user.userid,
            noteid: uuid(), folderCodeName,
            noteJson: JSON.stringify(noteInfo),
            noteType: noteType ?? "summary"
         }).returning({
            noteid: notesTable.noteid
         });
         return res[0].noteid!;
      })
   );
   
   await recordStudyStreak();
   studyPagesChanged();

   return result.success ? result.data : false;
}

export async function addNoteToNewFolder (noteInfo: NoteMaker, folderCodeName: string) {
   const result = await dalRequireAuth((user) => 
      dalDbOperation(async () => {
         const createdSubjectFolder = await db.insert(subjectFoldersTable).values({
            userid: user.userid!, name: folderCodeName
         });
         if (createdSubjectFolder.rowCount === 1) {
            const res = await db.insert(notesTable).values({
               userid: user.userid,
               noteid: uuid(), folderCodeName,
               noteJson: JSON.stringify(noteInfo)
            }).returning({
               noteid: notesTable.noteid
            });
            return res[0].noteid!;
         } else {
            throw new Error("Couldn't Make a Folder")
         }
      })
   );
   
   await recordStudyStreak();
   studyPagesChanged();

   return result.success ? result.data : false;
}

async function removeTasksNeedingDeletedNote (noteId: string) {
   if (!noteId.trim()) return false;

   const referencesNote = sql`(item.task #>> '{source,id}') = ${noteId}`;

   try {
      const result = await dalRequireAuth(user =>
         dalDbOperation(async () => {
            await db
               .update(studySessionsTable)
               .set({
                  tasks: sql`
                     (
                        select coalesce(
                           jsonb_agg(item.task order by item.position),
                           '[]'::jsonb
                        )
                        from jsonb_array_elements(${studySessionsTable.tasks})
                           with ordinality as item(task, position)
                        where (${referencesNote}) is not true
                     )
                  `,
                  version: sql`${studySessionsTable.version} + 1`,
               })
               .where(and(
                  exists(
                     db.select({ id: studyPlansTable.planId })
                        .from(studyPlansTable)
                        .where(and(
                           eq(studyPlansTable.planId, studySessionsTable.planId),
                           eq(studyPlansTable.userid, user.userid!),
                        ))
                  ),
                  sql`exists (
                     select 1
                     from jsonb_array_elements(${studySessionsTable.tasks}) as item(task)
                     where ${referencesNote}
                  )`,
               ));

            return true;
         })
      );

      return result.success;
   } catch (err) {
      console.error("Failed to remove study tasks for deleted note", err);
      return false;
   }
}

export async function deleteSubjectNote (noteId: string) {
   try {
      const deleted = await dalRequireSubscribedAuth(async user => 
         await dalDbOperation(async () => {
            const res = await db.delete(notesTable).where(and(
               eq(notesTable.userid, user.userid!),
               eq(notesTable.noteid, noteId),
            ));
            return res.rowCount === 1;
         })
      );
      const deletedStudySessions = await removeTasksNeedingDeletedNote(noteId);
      return (deleted.success && deletedStudySessions) ? deleted.data : false;
   } catch (err) {
      console.error(err);
      return false;
   }
}

export async function deleteSubjectNotes (noteIds: string[]) {
   try {
      const deleted = await dalRequireSubscribedAuth(async user => 
         await dalDbOperation(async () => {
            const res = await db.delete(notesTable).where(and(
               eq(notesTable.userid, user.userid!),
               inArray(notesTable.noteid, noteIds),
            ));
            return res.rowCount === noteIds.length;
         })
      );

      let deletedAllStudySessions = true;
      for (const noteId of noteIds) {
         const deletedStudySession = await removeTasksNeedingDeletedNote(noteId);
         if (!deletedStudySession) {
            deletedAllStudySessions = false;
            break;
         }
      }

      studyPagesChanged();
      return (deleted.success && deletedAllStudySessions) ? deleted.data : false;
   } catch (err) {
      console.error(err);
      return false;
   }
}

export async function renameUserNote (noteId: string, newName: string) {
   try {
      const updated = await dalRequireSubscribedAuth(async user => 
         await dalDbOperation(async () => {
            const res = await db.update(notesTable)
               .set({ noteName: newName })
               .where(and(
                  eq(notesTable.userid, user.userid!),
                  eq(notesTable.noteid, noteId),
               ));
            return res.rowCount === 1;
         })
      );
      studyPagesChanged();
      return updated.success ? updated.data : false;
   } catch (err) {
      console.error(err);
      return false;
   }
}