import { redirect } from "next/navigation";
import { notesTable, quizzesTable } from "@/db/schemas";
import { db } from "@/db";
import { desc, eq } from "drizzle-orm";
import { sanitise } from "@/utils/extractJson";
import { Metadata } from "next";
import { getCurrentUser } from "../actions/user";
import { getStudyStreak } from "../actions/studyStreak";
import { getDashboardMode } from "@/utils/studyPlan";
import { getTodayStudyCards } from "@/lib/todayStudyCards";
import HomePage from "./HomePage";
import NonSubHomePage from "./NonSubHomePage";

export async function generateMetadata (): Promise<Metadata> {
   return { title: "Home" }
}

export default async function Home () {
   const currentUser = await getCurrentUser();
   if (currentUser == null) redirect("/logout");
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
   
   if (!currentUser.is_subscribed) return <NonSubHomePage welcomeString={randomItem} />;

   // Home only shows the latest quiz and note, so don't load all of them.
   const [[lastQuiz], [lastNote], cards, streak] = await Promise.all([
      db.select({
            subject: quizzesTable.subject, subjectLevel: quizzesTable.subjectLevel, topic: quizzesTable.topic,
            scorePercentage: quizzesTable.scorePercentage, createdAt: quizzesTable.createdAt,
         })
         .from(quizzesTable).where(eq(quizzesTable.userid, currentUser.userid)).orderBy(desc(quizzesTable.createdAt)).limit(1),
      db.select().from(notesTable).where(eq(notesTable.userid, currentUser.userid)).orderBy(desc(notesTable.createdAt)).limit(1),
      getTodayStudyCards(currentUser.userid),
      getStudyStreak(),
   ]);

   return <HomePage
      mode={getDashboardMode(!!lastQuiz || !!lastNote, cards.plans)}
      lastQuizDone={lastQuiz ? sanitise(lastQuiz) : null}
      lastNoteTaken={lastNote ? sanitise(lastNote) : null}
      userStudyPlans={sanitise(cards.plans)}
      planSessions={sanitise(cards.planSessions)}
      streak={streak}
   />;
}
