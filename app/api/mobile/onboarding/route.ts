import { z } from "zod";
import { saveUserOnboarding } from "@/app/actions/onboarding";
import { authed, fail, ok, readJson } from "@/lib/mobile/http";

// answers: the same object the web onboarding passes to saveUserOnboarding.
export async function POST (request: Request) {
   return authed(async () => {
      const { answers } = await readJson(request, z.object({
         answers: z.looseObject({ studyDays: z.array(z.string()).default([]) }),
      }));
      const saved = await saveUserOnboarding(answers);
      if (!saved) return fail("server_error", "Couldn't save your answers. Please try again.");
      return ok({ ok: true });
   });
}
