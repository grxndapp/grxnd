import { dalDbOperation, dalRequireAuth, dalRequireAuthRedirect } from '@/dal/helpers'
import { Metadata } from 'next';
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
      dalDbOperation(() => loadPlanPage(user.userid!, planId))
   );

   if (studyPlanInformation.success && studyPlanInformation.data) {
      const { plan, overview } = studyPlanInformation.data;
      return <StudyPlanPage key={plan.planId} studyPlan={plan} studyPlanOverview={overview} />
   } else {
      return <NotFoundPage item="study-plan" />
   }
}
