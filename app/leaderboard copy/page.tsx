import { dalDbOperation, dalRequireSubscribedAuth, dalRequireSubscriber } from "@/dal/helpers";
import { db } from "@/db";
import { quizzesTable, scoresTable, usersTable } from "@/db/schemas";
import { getWeekRange } from "@/utils/date";
import { and, between, count, desc, eq, gt, sum } from "drizzle-orm";
import LeaderboardPage from "./LeaderboardPage";
import LoadingPage from "./loading";
import { Metadata } from "next";
import { sanitise } from "@/utils/extractJson";

export async function generateMetadata (): Promise<Metadata> {
   return { title: "Leaderboard" }
}

export default async function Leaderboard () {
   await dalRequireSubscriber();

   // get the week's highest scorers
   const { start, end } = getWeekRange();
   
   const leaderboard = await dalRequireSubscribedAuth(user => 
      dalDbOperation(async () => {
         const userQuizzes = await db
            .select({
               subject: quizzesTable.subject,
               subjectLevel: quizzesTable.subjectLevel,
               topic: quizzesTable.topic,
               scorePoints: quizzesTable.scorePoints
            })
            .from(quizzesTable)
            .orderBy(desc(quizzesTable.createdAt))
            .limit(4);

         const [currentUser] = await db
            .select({ points: scoresTable.score, })
            .from(scoresTable)
            .where(eq(scoresTable.userid, user.userid!));

         if (!user) return null;

         const [result] = await db
            .select({ usersAhead: count() })
            .from(scoresTable)
            .where(gt(scoresTable.score, currentUser.points!));
         
         const allTimeLeaderboard = await db
            .select({
               userid: usersTable.userid,
               name: usersTable.name,
               score: scoresTable.score
            })
            .from(usersTable)
            .innerJoin(scoresTable, eq(usersTable.userid, scoresTable.userid))
            .orderBy(desc(scoresTable.score))
            .limit(20)
         
         const currentWeekLeaderboard = await db
            .select({
               userid: usersTable.userid,
               name: usersTable.name,
               score: sum(quizzesTable.scorePoints).mapWith(Number)
            })
            .from(usersTable)
            .innerJoin(quizzesTable, and(
               eq(usersTable.userid, quizzesTable.userid),
               between(quizzesTable.createdAt, start, end)
            ))
            .orderBy(desc(sum(quizzesTable.scorePoints)))
            .groupBy(usersTable.userid, usersTable.name)
            .limit(10)
         
         return {
            userQuizzes,
            currentWeekLeaderboard,
            allTimeLeaderboard,
            leaderboardRank: result.usersAhead+1
         }
      })
   )
   
   if (leaderboard.success && leaderboard.data) {
      return <LeaderboardPage 
         thisWeek={JSON.parse(JSON.stringify(leaderboard.data.currentWeekLeaderboard))}
         allTime={JSON.parse(JSON.stringify(leaderboard.data.allTimeLeaderboard))}
         userQuizzes={sanitise(leaderboard.data.userQuizzes)}
         leaderboardRank={leaderboard.data.leaderboardRank}
      />;
   } else {
      return <LoadingPage />;
   }
}