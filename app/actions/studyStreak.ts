"use server"
import { dalDbOperation, dalRequireAuth } from "@/dal/helpers";
import { db } from "@/db";
import { studyStreaksTable } from "@/db/schemas";
import { getToday } from "@/utils/date";
import { eq, sql, lt } from "drizzle-orm";
import { getCurrentUser } from "./user";

export async function updateStudyStreak(timezone = "Europe/London") {
   const today = getToday(timezone);

   const nextStreak = sql<number>`
      CASE
         WHEN ${studyStreaksTable.lastStudyDate} = ${today}::date - 1
         THEN ${studyStreaksTable.currentStreak} + 1
         ELSE 1
      END
   `;

   const streakResult = await dalRequireAuth(user => 
      dalDbOperation(async () => {
         return await db
            .insert(studyStreaksTable)
            .values({
               userid: user.userid!,
               currentStreak: 1,
               longestStreak: 1,
               lastStudyDate: today,
            })
            .onConflictDoUpdate({
               target: studyStreaksTable.userid,
               set: {
                  currentStreak: nextStreak,
                  longestStreak: sql`
                     GREATEST(
                        ${studyStreaksTable.longestStreak},
                        ${nextStreak}
                     )
                  `,
                  lastStudyDate: today,
                  updatedAt: new Date(),
               },
               setWhere: lt(studyStreaksTable.lastStudyDate, today),
            })
            .returning();
      })
   )

   if (!streakResult.success) return false;
   if (!streakResult.data) return false;
   if (streakResult.data.length < 1) return false;
   return streakResult.data[0];
}

export async function getStudyStreak(timezone = "Europe/London") {
   const today = getToday(timezone);

   const streakResult = await dalRequireAuth(user => 
      dalDbOperation(async () => {
         return await db
            .select({
               currentStreak: sql<number>`
                  CASE
                     WHEN ${studyStreaksTable.lastStudyDate} >= ${today}::date - 1
                        THEN ${studyStreaksTable.currentStreak}
                     ELSE 0
                  END
               `,
               longestStreak: studyStreaksTable.longestStreak,
               lastStudyDate: studyStreaksTable.lastStudyDate,
               studiedToday: sql<boolean>`
                  ${studyStreaksTable.lastStudyDate} = ${today}::date
               `,
               streakBroken: sql<boolean>`
                  ${studyStreaksTable.lastStudyDate} < ${today}::date - 1
               `,
               previousStreak: sql<number>`
                  CASE
                     WHEN ${studyStreaksTable.lastStudyDate} < ${today}::date - 1
                        THEN ${studyStreaksTable.currentStreak}
                     ELSE 0
                  END
               `,
            })
            .from(studyStreaksTable)
            .where(eq(studyStreaksTable.userid, user.userid!));
      })
   );

   if (!streakResult.success || !streakResult.data || streakResult.data.length < 1) {
      return {
         currentStreak: 0,
         longestStreak: 0,
         lastStudyDate: null,
         studiedToday: false,
         streakBroken: false,
         previousStreak: 0,
      };
   } else {
      return streakResult.data[0];
   }
}

export async function recordStudyStreak () {
   try {
      const user = await getCurrentUser();
      if (!user) throw Error("No User Found");
      return await updateStudyStreak();
   } catch (error) {
      console.log("Failed to update study streak:", error);
      return null;
   }
}