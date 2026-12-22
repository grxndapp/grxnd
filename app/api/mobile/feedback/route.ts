import { z } from "zod";
import { canSendFeedback, getAllRecentFeedback, userCreateFeedback } from "@/app/actions/feedback";
import { authed, fail, ok, plain, readJson } from "@/lib/mobile/http";

export async function GET () {
   return authed(async () => {
      const [feedback, canSend] = await Promise.all([getAllRecentFeedback(), canSendFeedback()]);
      return ok({ feedback: plain(feedback || []), canSend });
   }, { subscriber: true });
}

export async function POST (request: Request) {
   return authed(async () => {
      const { feedback } = await readJson(request, z.object({ feedback: z.string().trim().min(1).max(5000) }));
      const result = await userCreateFeedback(feedback);
      if (!result.sent) return fail("bad_request", result.error ?? "You can't send feedback right now.");
      return ok({ sent: true }, { status: 201 });
   }, { subscriber: true });
}
