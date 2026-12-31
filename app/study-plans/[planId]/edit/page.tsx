import { and, eq } from "drizzle-orm";
import { Metadata } from "next";
import { db } from "@/db";
import { studyPlansTable } from "@/db/schemas";
import { dalDbOperation, dalRequireAuth, dalRequireAuthRedirect } from "@/dal/helpers";
import NotFoundPage from "@/components/NotFoundPage/NotFoundPage";
import EditStudyPlanPage from "./EditStudyPlanPage";

type EditStudyPlanProps = {
   params: Promise<{
      planId: string;
   }>
}

export async function generateMetadata (): Promise<Metadata> {
   return { title: "Edit Study Plan" }
}

export default async function EditStudyPlan ({ params }: EditStudyPlanProps) {
   await dalRequireAuthRedirect();
   const { planId } = await params;

   const plan = await dalRequireAuth(user =>
      dalDbOperation(async () => {
         const [row] = await db
            .select({ subject: studyPlansTable.subjectInformation, days: studyPlansTable.days, minutes: studyPlansTable.minutes, targetGrade: studyPlansTable.targetGrade })
            .from(studyPlansTable)
            .where(and(eq(studyPlansTable.userid, user.userid!), eq(studyPlansTable.planId, planId)))
            .limit(1);
         return row ?? null;
      })
   );

   if (!plan.success || !plan.data) return <NotFoundPage item="study-plan" />;
   return <EditStudyPlanPage planId={planId} subject={plan.data.subject ?? ""} days={plan.data.days} minutes={plan.data.minutes} targetGrade={plan.data.targetGrade} />;
}
