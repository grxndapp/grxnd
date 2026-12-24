import { dalDbOperation, dalRequireAuthRedirect, dalRequireSubscribedAuth } from '@/dal/helpers'
import { Metadata } from 'next';
import { db } from '@/db';
import { quizzesTable, notesTable } from '@/db/schemas';
import { eq } from 'drizzle-orm';
import { NO_NOTE_CONTENT, noteSummaryColumns, quizSummaryColumns } from '@/lib/studyRows';
import { sanitise } from '@/utils/extractJson';
import LoadingPage from '../[planId]/loading';
import CreateStudyPlanPage from './CreateStudyPlanPage';

export async function generateMetadata (): Promise<Metadata> {
   return { title: "Create Study Plan" }
}

export default async function page() {
   await dalRequireAuthRedirect();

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
      return <CreateStudyPlanPage quizzes={sanitise(quizzes)} notes={sanitise(notes)} />;
   } else {
      return <LoadingPage />;
   }
}