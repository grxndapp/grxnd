"use server"
import { dalDbOperation, dalRequireAuth } from "@/dal/helpers";
import { db } from "@/db";
import { scoresTable, userOnboardingTable, usersTable } from "@/db/schemas";
import { eq, sql } from "drizzle-orm";

export async function saveUserOnboarding (answers: any) {
   try {
      const {
         studentType, subject, subjectLevel, milestone,
         goal, target_grade: targetGrade, motivation, studyBlocker, 
         confidence, studyDays, sessionMinutes, activity,
         topic, quiz
      } = answers;
      const pointsGained = 300;

      const saved = await dalRequireAuth(user => 
         dalDbOperation(async () => {
            const result = await db.insert(userOnboardingTable).values({
               userid: user.userid!,
               studentType, subject, subjectLevel, topic: topic ?? '',
               milestone, goal, targetGrade, motivation, studyBlocker, confidence,
               studyDays: [...studyDays], sessionMinutes, studyTime: '09:00',
               activity, quizScore: quiz ? parseInt(quiz) : null,
            });

            const result2 = await db.update(usersTable)
               .set({ onboarded: true })
               .where(eq(usersTable.userid, user.userid!));

            const result3 = await db.update(scoresTable)
               .set({ score: sql`${scoresTable.score} + ${pointsGained}` })
               .where(eq(scoresTable.userid, user.userid!));
            
            return (result.rowCount == 1 && result2.rowCount == 1 && result3.rowCount == 1)
         })
      )

      return saved.success ? saved.data : false;
   } catch (err) {
      console.log(err);
      console.error(err);
      return false;
   }
}