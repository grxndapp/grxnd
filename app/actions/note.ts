"use server"
import { dalDbOperation, dalRequireAuth, dalRequireSubscribedAuth } from "@/dal/helpers"
import { db } from "@/db"
import { notesTable, subjectFoldersTable } from "@/db/schemas"
import { uuid } from "@/utils/uuid"
import { and, eq, inArray } from "drizzle-orm"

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

   return result.success ? result.data : false;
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
      return deleted.success ? deleted.data : false;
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
      return deleted.success ? deleted.data : false;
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
      return updated.success ? updated.data : false;
   } catch (err) {
      console.error(err);
      return false;
   }
}