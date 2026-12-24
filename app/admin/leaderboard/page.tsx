import { dalDbOperation, dalRequireAdmin, dalRequireAdminAuth } from "@/dal/helpers";
import { db } from "@/db";
import { grxndHuntGiveawayTable, scoresTable, usersTable } from "@/db/schemas";
import { sanitise } from "@/utils/extractJson";
import { desc, eq, max, sql } from "drizzle-orm";
import { Metadata } from "next";
import LoadingPage from "./loading";
import LeaderboardPage from "./LeaderboardPage";

export async function generateMetadata (): Promise<Metadata> {
   return { title: "Leaderboard" }
}

export default async function AdminLeaderboard () {
   await dalRequireAdmin();

   const dataReq = await dalRequireAdminAuth(() =>
      dalDbOperation(async () => {
         // One score per user, even if a user ever has more than one row.
         const scores = db
            .select({ userid: scoresTable.userid, score: max(scoresTable.score).as("best_score") })
            .from(scoresTable)
            .groupBy(scoresTable.userid)
            .as("scores");
         const points = sql<number>`coalesce(${scores.score}, 0)`.mapWith(Number);

         return await db
            .select({
               userid: usersTable.userid,
               name: usersTable.name,
               email: usersTable.email,
               score: points,
               giveawayAnswers: grxndHuntGiveawayTable.answers,
               giveawayTriesLeft: grxndHuntGiveawayTable.triesLeft,
               giveawayCompletedAt: grxndHuntGiveawayTable.correctAnswerAt,
            })
            .from(usersTable)
            .leftJoin(scores, eq(scores.userid, usersTable.userid))
            .leftJoin(grxndHuntGiveawayTable, eq(grxndHuntGiveawayTable.userid, usersTable.userid))
            .orderBy(desc(points), usersTable.createdAt, usersTable.id);
      })
   )

   if (!dataReq.success) return <LoadingPage />

   return <LeaderboardPage players={sanitise(dataReq.data)} />
}
