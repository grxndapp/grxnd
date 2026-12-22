import { z } from "zod";
import { upvoteFeedback } from "@/app/actions/feedback";
import { authed, ok, readJson } from "@/lib/mobile/http";

// accumulator: 1 to upvote, -1 to remove a vote (the web passes these too).
export async function POST (request: Request, { params }: { params: Promise<{ feedbackId: string }> }) {
   return authed(async () => {
      const { feedbackId } = await params;
      const { accumulator } = await readJson(request, z.object({ accumulator: z.union([z.literal(1), z.literal(-1)]) }));
      return ok({ ok: await upvoteFeedback(feedbackId, accumulator) });
   }, { subscriber: true });
}
