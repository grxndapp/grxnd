import { z } from "zod";
import { createStudyPlan } from "@/app/actions/study-plan";
import { authed, fail, ok, plain, readJson } from "@/lib/mobile/http";

// Same body the web create page builds:
// answers = { ...onboarding personality, sessionMinutes, studyDays, subjectFullName, isDefaultSubject }
export async function POST (request: Request) {
   return authed(async () => {
      const { answers, examDate } = await readJson(request, z.object({
         answers: z.looseObject({
            studyDays: z.array(z.string()).min(1),
            subjectFullName: z.string().min(1),
            isDefaultSubject: z.boolean(),
         }),
         examDate: z.iso.date().or(z.iso.datetime()).nullable().optional(),
      }));
      const plan = await createStudyPlan({ answers, examDate: examDate ? new Date(examDate) : null });
      if (!plan) return fail("bad_request", "Couldn't create that study plan. Check the exam date is in the future.");
      return ok({ plan: plain(plan) }, { status: 201 });
   });
}
