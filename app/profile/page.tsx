import { dalDbOperation, dalRequireSubscribedAuth, dalRequireSubscriber } from "@/dal/helpers";
import { db } from "@/db";
import { quizzesTable } from "@/db/schemas";
import { desc, eq } from "drizzle-orm";
import { Metadata } from "next";
import { sanitise } from "@/utils/extractJson";
import { scoreAndRank } from "@/lib/mobile/score";
import ProfilePage from "./ProfilePage";
import LoadingPage from "./loading";

export async function generateMetadata (): Promise<Metadata> {
   return { title: "My Score" }
}

export default async function Profile () {
   await dalRequireSubscriber();
   
   const leaderboard = await dalRequireSubscribedAuth(user => 
      dalDbOperation(async () => {
         const [userQuizzes, { rank }] = await Promise.all([
            db.select({
                  subject: quizzesTable.subject,
                  subjectLevel: quizzesTable.subjectLevel,
                  topic: quizzesTable.topic,
                  scorePoints: quizzesTable.scorePoints
               })
               .from(quizzesTable)
               .where(eq(quizzesTable.userid, user.userid!))
               .orderBy(desc(quizzesTable.createdAt))
               .limit(4),
            scoreAndRank(user.userid!),
         ]);
         
         return {
            userQuizzes,
            leaderboardRank: rank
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