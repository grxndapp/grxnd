"use server"
import { and, asc, eq, exists, gt, isNotNull, isNull, lte, or, sql } from "drizzle-orm";
import { quizSessionProgress } from "@/utils/quizSessionProgress";
import { db } from "@/db";
import { scoresTable, studyPlansTable, studySessionsTable } from "@/db/schemas";
import { getCurrentUser } from "./user";
import { dalDbOperation, dalRequireAuth, dalRequireSubscribedAuth } from "@/dal/helpers";
import { studyPagesChanged } from "@/lib/studyPagesChanged";
import { compareDates } from "@/utils/date";

type Event = { kind: "start" } | { kind: "finish"; score: number | null };
const londonDate = new Intl.DateTimeFormat("sv-SE", {
   timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit",
});

function eligiblePlan (userid: string) {
   const today = londonDate.format(new Date());
   return and(
      eq(studyPlansTable.userid, userid),
      eq(studyPlansTable.active, true),
      lte(studyPlansTable.startDate, today),
      or(
         isNull(studyPlansTable.examDate),
         gt(studyPlansTable.examDate, today)
      )
   );
}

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
               return await db.batch([
                  db.update(studySessionsTable)
                  .set({ extraPointsAwarded: true })
                  .where(and(
                     eq(studySessionsTable.id, sessionId),
                     eq(studySessionsTable.planId, planId),
                  )),

                  db.update(scoresTable)
                  .set({ score: sql`${scoresTable.score} + ${completionPointsGained}` })
                  .where(eq(scoresTable.userid, user.userid!))
               ]);
            })
         )

         if (!results) return false;
         if (!results.success) return false;
         if (results.data[0].rowCount !== 1 || results.data[1].rowCount !== 1) return false;
      }

      return true;
   } catch (err) {
      console.log(err);
      return false;
   }
}

// Server only. Verify the activity and resolve the grade before calling.
export async function recordStudyTask (sessionId: string, taskId: string, resourceId: string | null, event: Event) {
   try {
      const user = await getCurrentUser();
      if (!user) throw Error("No user found");

      for (let retry = 0; retry < 4; retry++) {
         const [row] = await db
            .select({ session: studySessionsTable })
            .from(studySessionsTable)
            .innerJoin(studyPlansTable, eq(studyPlansTable.planId, studySessionsTable.planId))
            .where(and(
               eq(studySessionsTable.id, sessionId),
               eligiblePlan(user.userid))
            )
            .limit(1);
         if (!row) return null;
         
         const session = row.session;
         const task = session.tasks.find(t => t.id === taskId);
         if (!task) return null;
         
         const quiz = task.type === "quiz";
         const startingQuiz = quiz && event.kind === "start";
         if (!startingQuiz && !resourceId) {
            throw Error("Missing saved resource ID");
         }
   
         if (task.done) {
            return task.resourceId === resourceId ? session : null;
         }
         
         // if the session is already complete
         if (session.status !== "pending" && session.status !== "in_progress") return null;
         if (!quiz && task.resourceId && task.resourceId !== resourceId) return null;
         
         if (event.kind === "finish") {
            const score = event.score;
            if (quiz ? score === null || !Number.isFinite(score) || score < 0 || score > 100 : score !== null)
            throw Error("Invalid activity result");
         }
   
         // Starting a quiz records engagement only. Also clear stale links from older trackers.
         const savedId = startingQuiz ? null : resourceId;
         if (event.kind === "start" && session.status === "in_progress" && task.resourceId === savedId) return session;

         const tasks = session.tasks.map(t => t.id !== taskId ? t : {
            ...t, resourceId: savedId, done: event.kind === "finish", score: event.kind === "finish" ? event.score : null,
         });
   
         const complete = quizSessionProgress(tasks).complete;
         const now = new Date();

         const [updated] = await db
            .update(studySessionsTable)
            .set({
               tasks, status: complete ? "completed" : "in_progress",
               startedAt: session.startedAt ?? now,
               completedAt: complete ? now : null,
               version: session.version + 1,
            })
            .where(and(
               eq(studySessionsTable.id, session.id),
               eq(studySessionsTable.version, session.version),
               exists(db
                  .select({ id: studyPlansTable.planId }).from(studyPlansTable)
                  .where(and(
                     eq(studyPlansTable.planId, session.planId),
                     eligiblePlan(user.userid)
                  ))
               )
            ))
            .returning();
         
         if (updated) {
            await awardPointsForCompletedSessions(session.id, session.planId);
            return updated;
         }
      }
   
      throw Error("Session changed. Retry the task update.");
   } catch (err) {
      console.log(err);
      return null;
   }
}

type TrackPlanActivityProps = {
   subjectInformation: string;
   planId?: string;
   day: string;
   sourceId: string;
   type: "notes" | "quiz" | "flashcards";
   resourceId: string | null;
   event: Event;
   sessionId?: string;
   taskId?: string;
}

export async function trackPlanActivity (input: TrackPlanActivityProps) {
   // A finished task changes what the plan page and Home show.
   const finished = <T>(result: T) => {
      if (input.event.kind === "finish") studyPagesChanged();
      return result;
   };

   try {
      const rowsResult = await dalRequireAuth(user =>
         dalDbOperation(async () => {
            return await db
               .select({ session: studySessionsTable })
               .from(studySessionsTable)
               .innerJoin(studyPlansTable, eq(studyPlansTable.planId, studySessionsTable.planId))
               .where(and(
                  eligiblePlan(user.userid!),
                  eq(studyPlansTable.subjectInformation, input.subjectInformation),
                  eq(studySessionsTable.day, input.day),
                  input.planId ? eq(studyPlansTable.planId, input.planId) : undefined,
                  input.sessionId ? eq(studySessionsTable.id, input.sessionId) : undefined,
               ))
              .orderBy(
                  asc(studyPlansTable.examDate),
                  asc(studyPlansTable.planId)
               );
         })
      )

      if (!rowsResult.success) return null;
      
      const rows = rowsResult.data;

      if (input.sessionId || input.taskId) {
         if (!input.sessionId || !input.taskId) return null;

         const session = rows.find(({ session }) => session.id === input.sessionId)?.session;
         const task = session?.tasks.find(task =>
            task.id === input.taskId &&
            task.type === input.type &&
            task.source.id === input.sourceId
         );

         if (!session || !task) return null;

         return finished(await recordStudyTask(session.id, task.id, input.resourceId, input.event));
      }

      const matches = rows.flatMap(({ session }) => 
         session.tasks
            .filter(t => t.source.id === input.sourceId && t.type === input.type)
            .map(task => ({ session, task })
      ));

      const linked = input.resourceId
         ? matches.find(({task}) => task.resourceId === input.resourceId)
         : undefined;
      
      const match = linked ?? matches.find(({ session, task }) =>
         (session.status === "pending" || session.status === "in_progress") &&
         !task.done &&
         (task.resourceId === null || task.type === "quiz")
      );
      
      if (!match) return null;
      
      return finished(await recordStudyTask(match.session.id, match.task.id, input.resourceId, input.event));

   } catch (err) {
      console.log(err);
      return null;
   }
}
