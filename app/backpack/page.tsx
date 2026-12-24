import { dalDbOperation, dalRequireSubscribedAuth, dalRequireSubscriber } from "@/dal/helpers";
import { db } from "@/db";
import { quizzesTable, notesTable } from "@/db/schemas";
import { eq } from "drizzle-orm";
import { Metadata } from "next";
import { sanitise } from "@/utils/extractJson";
import { NO_NOTE_CONTENT, noteSummaryColumns, quizSummaryColumns } from "@/lib/studyRows";
import LoadingPage from "./loading";
import BackPackPage from "./BackPack";

export async function generateMetadata (): Promise<Metadata> {
   return { title: "Backpack" }
}

export default async function BackPack () {
   await dalRequireSubscriber();

   const dataReq = await dalRequireSubscribedAuth(user => 
      dalDbOperation(async () => {
         const [quizzes, notes] = await Promise.all([
            db.select(quizSummaryColumns).from(quizzesTable).where(eq(quizzesTable.userid, user.userid!)),
            db.select(noteSummaryColumns).from(notesTable).where(eq(notesTable.userid, user.userid!)),
         ]);
         return { quizzes, notes: notes.map(note => ({ ...note, noteJson: NO_NOTE_CONTENT })) }
      })
   );

   if (dataReq.success) {
      const { quizzes, notes } = dataReq.data;
      return <BackPackPage 
         quizzes={sanitise(quizzes)}
         notes={sanitise(notes)}
      />;
   } else {
      return <LoadingPage />;
   }
}