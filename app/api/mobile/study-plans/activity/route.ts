import { z } from "zod";
import { trackPlanActivity } from "@/app/actions/record-study-plan";
import { sessionForApp } from "@/lib/mobile/planTasks";
import { authed, ok, plain, readJson } from "@/lib/mobile/http";

// Same input as trackPlanActivity() on the web (called when a task starts, finishes or is skipped). Quizzes are marked from the saved quiz, not the score sent here.
const schema = z.object({
   planId: z.string().optional(),
   subjectInformation: z.string().min(1),
   day: z.string().min(1),
   sourceId: z.string(),
   type: z.enum(["notes", "quiz", "flashcards", "fitb"]),
   resourceId: z.string().nullable(),
   event: z.discriminatedUnion("kind", [
      z.object({ kind: z.literal("start") }),
      z.object({ kind: z.literal("finish"), score: z.number().nullable() }),
      z.object({ kind: z.literal("skip") }),
   ]),
   sessionId: z.string().optional(),
   taskId: z.string().optional(),
});

export async function POST (request: Request) {
   return authed(async () => {
      const input = await readJson(request, schema);
      const tracked = await trackPlanActivity(input);
      // outcome: how a quiz went against the plan's pass mark, and what to tell the student.
      return ok(plain({ result: sessionForApp(request, tracked?.session ?? null), outcome: tracked?.outcome ?? null }));
   });
}
