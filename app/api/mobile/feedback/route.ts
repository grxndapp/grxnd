import { z } from "zod";
import { canSendFeedback, getAllRecentFeedback, userCreateFeedback } from "@/app/actions/feedback";
import { authed, fail, ok, plain, readJson } from "@/lib/mobile/http";

/** Everyone finds out if they can send. Only Pro gets the board itself (it's empty for free users). */
export async function GET () {
   return authed(async user => {
      const [feedback, canSend] = await Promise.all([user.is_subscribed ? getAllRecentFeedback() : [], canSendFeedback()]);
      return ok({ feedback: plain(feedback || []), canSend });
   });
}

export async function POST (request: Request) {
   return authed(async () => {
      const { feedback } = await readJson(request, z.object({ feedback: z.string().trim().min(1).max(5000) }));
      const result = await userCreateFeedback(feedback);
      if (!result.sent) return fail("bad_request", result.error ?? "You can't send feedback right now.");
      return ok({ sent: true }, { status: 201 });
   });
}
