import { deleteStudyPlan } from "@/app/actions/study-plan";
import { loadPlanPage } from "@/lib/planPage";
import { subjectInfoFromFullName } from "@/lib/mobile/subjects";
import { authed, fail, ok, plain } from "@/lib/mobile/http";

// Data for app/study-plans/[planId]/page.tsx.
export async function GET (_request: Request, { params }: { params: Promise<{ planId: string }> }) {
   return authed(async user => {
      const { planId } = await params;
      const page = await loadPlanPage(user.userid!, planId);
      if (!page) return fail("not_found", "Study plan not found.");

      return ok(plain({
         studyPlan: page.plan,
         subject: subjectInfoFromFullName(page.plan.subjectInformation ?? ""),
         overview: page.overview,
      }));
   });
}

export async function DELETE (_request: Request, { params }: { params: Promise<{ planId: string }> }) {
   return authed(async () => {
      const { planId } = await params;
      const deleted = await deleteStudyPlan(planId);
      if (!deleted) return fail("not_found", "Study plan not found.");
      return ok({ ok: true });
   });
}
