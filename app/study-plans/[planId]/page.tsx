import { dalDbOperation, dalRequireAuth, dalRequireAuthRedirect } from '@/dal/helpers'
import { Metadata } from 'next';
import { db } from '@/db';
import { notesTable, quizzesTable, studyPlansTable } from '@/db/schemas';
import { and, desc, eq } from 'drizzle-orm';
import { sanitise } from '@/utils/extractJson';
import { fullSubjectBreakDown } from '@/utils/subjects';
import StudyPlanPage from './StudyPlanPage';
import NotFoundPage from '@/components/NotFoundPage/NotFoundPage';

type StudyPlanPageProps = {
   params: Promise<{
      planId: string;
   }>
}

export async function generateMetadata (): Promise<Metadata> {
   return { title: "Study Plan" }
}

export default async function page({ params }: StudyPlanPageProps) {
   await dalRequireAuthRedirect();
   const { planId } = await params;

   const studyPlanInformation = await dalRequireAuth(user => 
      dalDbOperation(async () => {
         const [studyPlan] = await db.select().from(studyPlansTable)
            .where(and(
               eq(studyPlansTable.userid, user.userid!),
               eq(studyPlansTable.planId, planId),
            )).limit(1);
         
         if (!studyPlan) return { quizzes: [], notes: [], studyPlan: [] }

         const fullBreakdown = fullSubjectBreakDown(studyPlan.subjectInformation!);
         const quizzes = await db.select()
            .from(quizzesTable)
            .where(and(
               eq(quizzesTable.userid, user.userid!),
               eq(quizzesTable.subject, fullBreakdown.subject),
               eq(quizzesTable.subjectLevel, fullBreakdown.subjectLevel),
            ))
            .orderBy(desc(quizzesTable.createdAt));
         
         const notes = await db.select()
            .from(notesTable)
            .where(and(
               eq(notesTable.userid, user.userid!),
               eq(notesTable.folderCodeName, studyPlan.subjectInformation?.toLowerCase()!),
            ))
            .orderBy(desc(notesTable.createdAt));
         
         return { quizzes, notes, studyPlan: [studyPlan] }
      })
   )

   if (studyPlanInformation.success) {
      if (studyPlanInformation.data?.studyPlan.length! > 0) {
         const { studyPlan, quizzes, notes } = studyPlanInformation.data;
         const plan = studyPlan[0];

         return <StudyPlanPage studyPlan={sanitise(plan)} quizzes={sanitise(quizzes)} notes={sanitise(notes)} />
      } else {
         return <NotFoundPage item="study-plan" />
      }
   } else {
      return <NotFoundPage item="study-plan" />
   }
}