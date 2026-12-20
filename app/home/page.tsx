import { redirect } from "next/navigation";
import { dalCheckUserSubscription, dalDbOperation, dalRequireSubscribedAuth} from "@/dal/helpers";
import { notesTable, quizzesTable, studyPlansTable } from "@/db/schemas";
import { db } from "@/db";
import { and, desc, eq } from "drizzle-orm";
import { sanitise } from "@/utils/extractJson";
import { Metadata } from "next";
import { getCurrentUser } from "../actions/user";
import { getDashboardMode } from "@/utils/studyPlan";
import HomePage from "./HomePage";
import LoadingPage from "./loading";
import NonSubHomePage from "./NonSubHomePage";

export async function generateMetadata (): Promise<Metadata> {
   return { title: "Home" }
}

export default async function Home () {
   const currentUser = await getCurrentUser();
   const subscriptionStatus = await dalCheckUserSubscription();

   if (currentUser == null) redirect("/logout");
   if (subscriptionStatus == "session-no-user") redirect("/logout");
   if (subscriptionStatus == "no-user") redirect("/sign-in");

   if (!currentUser.onboarded) redirect("/onboarding");
   
   const welcomeQuestions = [
      "Ready to study today?",
      "One hour of study keeps the F away.",
      "Brain: loading... are you logging in?",
      "Time to lock in or keep scrolling?",
      "Your future self is watching. Start studying?",
      "Let's turn confusion into conclusion.",
      "Books won't bite... probably. Start?",
      "Want to flex those brain muscles?",
      "Studying now = chilling later. You in?",
      "Ready to escape the homework matrix?",
      "Grades don't grind themselves. Shall we?",
      "Your GPA just texted me... it needs help.",
      "One session today, less panic tomorrow."
   ];
   const randomItem = welcomeQuestions[Math.floor(Math.random() * welcomeQuestions.length)];
   
   if (subscriptionStatus == "not-subscribed") return <NonSubHomePage welcomeString={randomItem} />;

   const dataReq = await dalRequireSubscribedAuth(user => 
      dalDbOperation(async () => {
         const quizzes = await db.select().from(quizzesTable).where(eq(quizzesTable.userid, user.userid!)).orderBy(desc(quizzesTable.createdAt));
         const notes = await db.select().from(notesTable).where(eq(notesTable.userid, user.userid!)).orderBy(desc(notesTable.createdAt));
         const activePlans = await db.select({ id: studyPlansTable.planId }).from(studyPlansTable).where(and(
            eq(studyPlansTable.userid, user.userid!),
            eq(studyPlansTable.active, true),
         ));
         return { quizzes, notes, activePlans }
      })
   );

   
   if (dataReq.success) {
      const { quizzes, notes, activePlans } = dataReq.data;
      const materials = (quizzes.length ?? 0) + (notes.length ?? 0);
      const hasMaterials = (materials > 0)
      const dashboardMode = getDashboardMode(hasMaterials, activePlans);

      return <HomePage 
         mode={dashboardMode}
         welcomeString={randomItem}
         quizzes={sanitise(quizzes)} notes={sanitise(notes)}
      />;
   } else {
      return <LoadingPage />;
   }
}