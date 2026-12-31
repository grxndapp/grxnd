"use server"
import { and, eq, exists, isNotNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { scoresTable, studyPlansTable, studySessionsTable } from "@/db/schemas";
import { getCurrentUser } from "./user";
import { dalDbOperation, dalRequireSubscribedAuth } from "@/dal/helpers";
import { StudyTaskResult, trackStudyTask, TrackPlanActivityProps } from "@/lib/recordStudyTask";
import { studyPagesChanged } from "@/lib/studyPagesChanged";
import { compareDates } from "@/utils/date";

export async function awardPointsForCompletedSessions (sessionId: string, planId: string) {
   try {
      const user = await getCurrentUser();
      if (!user) throw Error("No user found");

      const completedSessionsQuery = await dalRequireSubscribedAuth(user => 
         dalDbOperation(async () => {
            return await db.select()
               .from(studySessionsTable)
               .where(and(
                  eq(studySessionsTable.id, sessionId),
                  eq(studySessionsTable.planId, planId),
                  eq(studySessionsTable.extraPointsAwarded, false),
                  eq(studySessionsTable.status, "completed"),
                  isNotNull(studySessionsTable.completedAt),
                  exists(db.select({ id: studyPlansTable.planId }).from(studyPlansTable)
                     .where(and(eq(studyPlansTable.planId, studySessionsTable.planId), eq(studyPlansTable.userid, user.userid!)))),
               ))
         })
      );

      if (!completedSessionsQuery.success) return false;

      const completedSessions = completedSessionsQuery.data;
      const completionPointsGained = 50;

      if (completedSessions.length < 1) return true;

      const completedSession = completedSessions[0];
      if (compareDates(completedSession.startedAt!, completedSession.completedAt!, "date-eq")) {
         const results = await dalRequireSubscribedAuth(user => 
            dalDbOperation(async () => {
               // Home and the quiz page can both ask at the same moment. Only the one that marks it gives the points.
               const marked = await db.update(studySessionsTable)
                  .set({ extraPointsAwarded: true })
                  .where(and(
                     eq(studySessionsTable.id, sessionId),
                     eq(studySessionsTable.planId, planId),
                     eq(studySessionsTable.extraPointsAwarded, false),
                  ));
               if (marked.rowCount !== 1) return true;

               const scored = await db.update(scoresTable)
                  .set({ score: sql`${scoresTable.score} + ${completionPointsGained}` })
                  .where(eq(scoresTable.userid, user.userid!));
               return scored.rowCount === 1;
            })
         )

         if (!results) return false;
         if (!results.success) return false;
         if (!results.data) return false;
      }

      return true;
   } catch (err) {
      console.log(err);
      return false;
   }
}

/**
 * Starts, finishes or skips a study plan task. The server marks quizzes itself, so a quiz below the pass mark stays open.
 * Null when it doesn't match one of today's tasks.
 */
export async function trackPlanActivity (input: TrackPlanActivityProps): Promise<StudyTaskResult | null> {
   try {
      const user = await getCurrentUser();
      if (!user?.userid) return null;

      const result = await trackStudyTask(user.userid, input);
      if (result?.session.status === "completed" && !result.session.extraPointsAwarded) {
         await awardPointsForCompletedSessions(result.session.id, result.session.planId);
      }
      // A finished task changes what the plan page and Home show.
      if (result && input.event.kind !== "start") studyPagesChanged();
      return result;
   } catch (err) {
      console.log(err);
      return null;
   }
}
