"use server"
import { dalDbOperation, dalRequireAuth } from "@/dal/helpers"
import { db } from "@/db"
import { quizzesTable, scoresTable, tempQuizzesTable } from "@/db/schemas"
import { uuid } from "@/utils/uuid";
import { eq, sql } from "drizzle-orm";
import { studyPagesChanged } from "@/lib/studyPagesChanged";
import { recordStudyStreak } from "./studyStreak";

type SaveUserQuizParams = {
   subjectLevel: string;
   subject: string;
   subjectTopic: string;
   score: number;
   scorePercentage: number;
   pointsGained: number;
   quizJson: string;
   noteid?: string;
}

export async function saveUserQuiz (params: SaveUserQuizParams) {
   const {
      subjectLevel, subject, subjectTopic,
      score, scorePercentage, pointsGained,
      quizJson, noteid,
   } = params;
   const newQuizId = uuid();
   const result = await dalRequireAuth((user) => 
      dalDbOperation(async () => {
         // The quiz and its points are saved together, so trying again can't save the quiz twice.
         const [[newQuiz], updatedScore] = await db.batch([db.insert(quizzesTable).values({
            quizId: newQuizId,
            userid: user.userid!,
            subjectLevel, subject, topic: subjectTopic,
            score, scorePercentage: Math.round(scorePercentage), scorePoints: pointsGained,
            quizJson,
            noteid: noteid ?? null
         })
         .returning({ quizId: quizzesTable.quizId }), db
            .update(scoresTable)
            .set({
               score: sql`${scoresTable.score} + ${pointsGained}`
            })
            .where(eq(scoresTable.userid, user.userid!))]);

         // An old account might not have a score yet.
         if (updatedScore.rowCount === 0) await db.insert(scoresTable).values({ userid: user.userid!, score: pointsGained }).catch(console.error);
         return newQuiz.quizId;
      })
   );

   await recordStudyStreak();
   studyPagesChanged();

   return result.success ? result.data : null;
}

export async function createTempQuiz (title: string, subject: string, quizJson: string) {
   try {
      const result = await dalRequireAuth((user) => 
         dalDbOperation(async () => {
            const [res] = await db.insert(tempQuizzesTable).values({
               subject, title, quizJson
            }).returning({ id: tempQuizzesTable.id });
            if (!res) return false;
      
            return res.id;
         })
      );

      return result.success ? result.data : false;
   } catch (err) {
      console.error(err)
      return false;
   }
}

export async function deleteTempQuiz (tempId: string) {
   try {
      const result = await dalRequireAuth((user) => 
         dalDbOperation(async () => {
            const res = await db.delete(tempQuizzesTable).where(eq(tempQuizzesTable.id, tempId));
            return res.rowCount === 1;
         })
      );

      return result.success ? result.data : false;
   } catch (err) {
      console.error(err)
      return false;
   }
}