import { dalDbOperation, dalRequireAuth, dalRequireAuthRedirect } from "@/dal/helpers";
import { db } from "@/db";
import { grxndTutorUsageTable } from "@/db/schemas";
import { sanitise } from "@/utils/extractJson";
import { and, eq } from "drizzle-orm";
import LoadingPage from "./loading";
import GrxndTutorSolutionPage from "./GrxndTutorSolutionPage";
import NotFoundPage from "@/components/NotFoundPage/NotFoundPage";

type GrxndTutorSolutionProps = {
   params: Promise<{
      usageid: string;
   }>
}

export const dynamic = "force-dynamic";

export default async function GrxndTutorSolution ({ params }: GrxndTutorSolutionProps) {
   await dalRequireAuthRedirect();

   const { usageid } = await params;

   const usageData = await dalRequireAuth(user =>
      dalDbOperation(async () => {
         return await db
            .select().from(grxndTutorUsageTable)
            .where(and(eq(grxndTutorUsageTable.userid, user.userid!), eq(grxndTutorUsageTable.tutorUsageId, usageid)))
            .limit(1)
      })
   )

   if (usageData.success) {
      if (usageData.data.length > 0) {
         return <GrxndTutorSolutionPage tutorUsage={sanitise(usageData.data[0] as any)} />
      } else {
         return <NotFoundPage item="grxnd-tutor-question" />
      }
   } else {
      return <NotFoundPage item="grxnd-tutor-question" />
   }
}