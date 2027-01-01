import { dalDbOperation, dalRequireSubscribedAuth, dalRequireSubscriber } from "@/dal/helpers";
import { db } from "@/db";
import { quizzesTable, notesTable } from "@/db/schemas";
import { eq } from "drizzle-orm";
import { Metadata } from "next";
import { sanitise } from "@/utils/extractJson";
import { NO_NOTE_CONTENT, noteSummaryColumns, quizSummaryColumns } from "@/lib/studyRows";
import LoadingPage from "./loading";
import BackPackPage from "./BackPack";
import { runLms } from "@/lib/lms/service";
import { SHOW_CONNECT_UNI } from "@/lib/lms/show";

export async function generateMetadata (): Promise<Metadata> {
   return { title: "Backpack" }
}

export default async function BackPack () {
   await dalRequireSubscriber();

   const dataReq = await dalRequireSubscribedAuth(user => 
      dalDbOperation(async () => {
         const [quizzes, notes, uni] = await Promise.all([
            db.select(quizSummaryColumns).from(quizzesTable).where(eq(quizzesTable.userid, user.userid!)),
            db.select(noteSummaryColumns).from(notesTable).where(eq(notesTable.userid, user.userid!)),
            // Uni courses are an extra, so the Backpack still opens without them.
            !SHOW_CONNECT_UNI ? null : runLms({ userid: user.userid!, email: user.email! }, "overview", {}).catch(error => { console.error("Could not load uni courses", error); return null; }),
         ]);
         return { uni, quizzes, notes: notes.map(note => ({ ...note, noteJson: NO_NOTE_CONTENT })) }
      })
   );

   if (dataReq.success) {
      const { quizzes, notes, uni } = dataReq.data;
      return <BackPackPage 
         quizzes={sanitise(quizzes)}
         notes={sanitise(notes)}
         courses={uni?.courses.filter(course => course.chosen) ?? []}
         uniConnected={!uni || uni.connections.some(({ status }) => status !== "waiting")}
      />;
   } else {
      return <LoadingPage />;
   }
}