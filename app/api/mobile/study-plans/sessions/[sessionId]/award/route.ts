import { z } from "zod";
import { awardPointsForCompletedSessions } from "@/app/actions/record-study-plan";
import { authed, ok, readJson } from "@/lib/mobile/http";

// GET home already does this for today's sessions; exposed for parity with StudyPlanCard.
export async function POST (request: Request, { params }: { params: Promise<{ sessionId: string }> }) {
   return authed(async () => {
      const { sessionId } = await params;
      const { planId } = await readJson(request, z.object({ planId: z.string().min(1) }));
      return ok({ ok: await awardPointsForCompletedSessions(sessionId, planId) });
   }, { subscriber: true });
}
