import { dalDbOperation, dalRequireAuthRedirect, dalRequireAuth } from '@/dal/helpers'
import { db } from '@/db';
import { quizzesTable } from '@/db/schemas';
import { eq } from 'drizzle-orm';
import { sanitise } from '@/utils/extractJson';
import { Metadata } from 'next';
import LoadingPage from './loading';
import ExamReadyScorePage from './ExamReadyScorePage';

export async function generateMetadata (): Promise<Metadata> {
   return { title: "Exam Ready Score" }
}

export default async function page() {
   await dalRequireAuthRedirect();

   const dataReq = await dalRequireAuth(user => 
      dalDbOperation(async () => {
         const quizzes = await db
            .select()
            .from(quizzesTable)
            .where(eq(quizzesTable.userid, user.userid!))
         
         return quizzes;
      })
   );

   if (dataReq.success) {
      return <ExamReadyScorePage quizzes={sanitise(dataReq.data)} />
   } else {
      return <LoadingPage />
   }

}
