import { dalDbOperation, dalRequireSubscribedAuth, dalRequireSubscriber } from "@/dal/helpers";
import { db } from "@/db";
import { quizzesTable, scoresTable } from "@/db/schemas";
import { count, desc, eq, gt } from "drizzle-orm";
import { Metadata } from "next";
import { sanitise } from "@/utils/extractJson";
import ProfilePage from "./ProfilePage";
import LoadingPage from "./loading";

export async function generateMetadata (): Promise<Metadata> {
   return { title: "My Score" }
}

export default async function Profile () {
   await dalRequireSubscriber();
   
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
            .where(eq(quizzesTable.userid, user.userid!))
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
         
         return {
            userQuizzes,
            leaderboardRank: result.usersAhead+1
         }
      })
   )
   
   if (leaderboard.success && leaderboard.data) {
      return <ProfilePage 
         userQuizzes={sanitise(leaderboard.data.userQuizzes)}
         leaderboardRank={leaderboard.data.leaderboardRank}
      />;
   } else {
      return <LoadingPage />;
   }
}