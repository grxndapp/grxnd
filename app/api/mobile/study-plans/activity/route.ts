import { z } from "zod";
import { trackPlanActivity } from "@/app/actions/record-study-plan";
import { authed, ok, readJson } from "@/lib/mobile/http";

// Same input as trackPlanActivity() on the web (called when a note/quiz/flashcard task starts or finishes).
const schema = z.object({
   planId: z.string().optional(),
   subjectInformation: z.string().min(1),
   day: z.string().min(1),
   sourceId: z.string(),
   type: z.enum(["notes", "quiz", "flashcards"]),
   resourceId: z.string().nullable(),
   event: z.discriminatedUnion("kind", [
      z.object({ kind: z.literal("start") }),
      z.object({ kind: z.literal("finish"), score: z.number().nullable() }),
   ]),
   sessionId: z.string().optional(),
   taskId: z.string().optional(),
});

export async function POST (request: Request) {
   return authed(async () => {
      const input = await readJson(request, schema);
      const result = await trackPlanActivity(input as any);
      return ok({ result: result ?? null });
   });
}
