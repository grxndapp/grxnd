import { z } from "zod";
import { deactivateStudyPlan } from "@/app/actions/study-plan";
import { authed, ok, readJson } from "@/lib/mobile/http";

export async function POST (request: Request, { params }: { params: Promise<{ planId: string }> }) {
   return authed(async () => {
      const { planId } = await params;
      const { examDate } = await readJson(request, z.object({ examDate: z.string().min(1) }));
      return ok({ ok: await deactivateStudyPlan(planId, examDate) });
   });
}
