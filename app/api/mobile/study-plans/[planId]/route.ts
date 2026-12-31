import { z } from "zod";
import { deleteStudyPlan, updateStudySchedule } from "@/app/actions/study-plan";
import { loadExamProgress } from "@/lib/examProgress";
import { loadPlanPage } from "@/lib/planPage";
import { subjectInfoFromFullName } from "@/lib/mobile/subjects";
import { sessionForApp } from "@/lib/mobile/planTasks";
import { targetGrades } from "@/utils/studyEngine";
import { authed, fail, ok, plain, readJson } from "@/lib/mobile/http";

// Data for app/study-plans/[planId]/page.tsx.
export async function GET (request: Request, { params }: { params: Promise<{ planId: string }> }) {
   return authed(async user => {
      const { planId } = await params;
      const page = await loadPlanPage(user.userid!, planId);
      if (!page) return fail("not_found", "Study plan not found.");

      return ok(plain({
         studyPlan: page.plan,
         subject: subjectInfoFromFullName(page.plan.subjectInformation ?? ""),
         overview: { ...page.overview, session: sessionForApp(request, page.overview.session) },
         examProgress: await loadExamProgress(user.userid!, page.plan),
      }));
   });
}

/** Changes the plan's study days (0 = Sunday), session length and, if sent, target grade. */
export async function PATCH (request: Request, { params }: { params: Promise<{ planId: string }> }) {
   return authed(async () => {
      const { planId } = await params;
      const schedule = await readJson(request, z.object({
         days: z.array(z.int().min(0).max(6)).min(1),
         minutes: z.int().min(5),
         targetGrade: z.string().toUpperCase().pipe(z.enum(targetGrades)).optional(),
      }));
      const saved = await updateStudySchedule(planId, schedule);
      if (!saved) return fail("not_found", "Study plan not found.");
      return ok(saved);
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
