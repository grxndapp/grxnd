"use server"
import { dalDbOperation, dalRequireAuth } from "@/dal/helpers";
import { db } from "@/db";
import { flashcardsTable } from "@/db/schemas";
import { uuid } from "@/utils/uuid";
import { and, eq } from "drizzle-orm";
import { recordStudyStreak } from "./studyStreak";

export async function createFlashcard (subjectInfo: string, flashcardJson: string, noteid?: string, topic?: string) {
   try {
      const result = await dalRequireAuth(user =>
         dalDbOperation(async () => {
            const res = await db
               .insert(flashcardsTable)
               .values({
                  flashcardId: uuid(),
                  userid: user.userid!,
                  flashcardJson,
                  noteid: noteid ?? null,
                  topic: topic ?? null,
                  subjectInformation: subjectInfo
               })
               .returning();
            
            return res;
         })
      )
   
      await recordStudyStreak();

      return result.success
         ? (result.data.length > 0) ? result.data[0] : null
         : null;
   } catch (err) {
      console.log(err);
      return null;
   }
}

export async function deleteFlashcard (flashcardId: string) {
   try {
      const result = await dalRequireAuth(user =>
         dalDbOperation(async () => {
            const res = await db
               .delete(flashcardsTable)
               .where(and(
                  eq(flashcardsTable.userid, user.userid!),
                  eq(flashcardsTable.flashcardId, flashcardId),
               ));
            return res.rowCount == 1;
         })
      );
      return result.success ? result.data : false;
   } catch (err) {
      console.log(err);
      return false;
   }
}