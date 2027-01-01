"use server"
import { dalDbOperation, dalRequireAuth } from "@/dal/helpers";
import { db } from "@/db";
import { scoresTable, userOnboardingTable, usersTable } from "@/db/schemas";
import { trackServerError } from "@/lib/tracking";
import { isPastSchool, tidyAnswer } from "@/lib/studentType";
import { and, eq, exists, sql } from "drizzle-orm";

const POINTS_GAINED = 300;

/** Saves the onboarding answers. Saving again replaces them, and the points are only given once. */
export async function saveUserOnboarding (answers: any) {
   try {
      const {
         studentType, course, milestone,
         goal, target_grade: targetGrade, motivation, studyBlocker, 
         confidence, studyDays, sessionMinutes, activity,
         topic, quiz_score: quizScore
      } = answers;
      // Past high school they type their course and module. The course goes where school students have their level.
      const typed = isPastSchool(studentType) && course;
      const subject = typed ? tidyAnswer(answers.subject) : answers.subject;
      const subjectLevel = typed ? tidyAnswer(course) : answers.subjectLevel;

      const saved = await dalRequireAuth(user => 
         dalDbOperation(async () => {
            const row = {
               studentType, subject, subjectLevel, topic: topic ?? '',
               milestone, goal, targetGrade, motivation, studyBlocker, confidence,
               studyDays: [...(studyDays ?? [])], sessionMinutes, studyTime: '09:00',
               activity, quizScore: quizScore ? parseInt(quizScore) : null,
            };
            // All or nothing. The points go first, while "onboarded" still says if this is the first time.
            const results = await db.batch([
               db.update(scoresTable)
                  .set({ score: sql`${scoresTable.score} + ${POINTS_GAINED}` })
                  .where(and(
                     eq(scoresTable.userid, user.userid!),
                     exists(db.select({ one: sql`1` }).from(usersTable).where(and(
                        eq(usersTable.userid, user.userid!), sql`${usersTable.onboarded} is not true`,
                     ))),
                  )),
               db.insert(userOnboardingTable).values({ userid: user.userid!, ...row })
                  .onConflictDoUpdate({ target: userOnboardingTable.userid, set: row }),
               db.update(usersTable).set({ onboarded: true }).where(eq(usersTable.userid, user.userid!)),
            ]);
            return results[2].rowCount === 1;
         })
      )

      if (!saved.success) {
         // Someone who can't save this can't get past onboarding, so it has to show up in /admin/stats.
         const { error } = saved;
         await trackServerError("error" in error ? error.error : new Error(error.type), "Onboarding");
         return false;
      }
      return saved.data;
   } catch (err) {
      console.error(err);
      return false;
   }
}
