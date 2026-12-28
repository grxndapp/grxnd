import { dalDbOperation, dalRequireAuth, dalRequireAuthRedirect } from '@/dal/helpers'
import { Metadata } from 'next';
import { loadExamProgress } from '@/lib/examProgress';
import { loadPlanPage } from '@/lib/planPage';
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
         const page = await loadPlanPage(user.userid!, planId);
         return page && { ...page, examProgress: await loadExamProgress(user.userid!, page.plan) };
      })
   );

   if (studyPlanInformation.success && studyPlanInformation.data) {
      const { plan, overview, examProgress } = studyPlanInformation.data;
      return <StudyPlanPage key={plan.planId} studyPlan={plan} studyPlanOverview={overview} examProgress={examProgress} />
   } else {
      return <NotFoundPage item="study-plan" />
   }
}
