import { z } from "zod";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { grxndTutorUsageTable } from "@/db/schemas";
import { addTutorUsage } from "@/app/actions/tutor";
import { solvedQuestions } from "@/lib/tutorDiary";
import { authed, fail, ok, plain, readJson } from "@/lib/mobile/http";

export async function GET () {
   return authed(async user => {
      // The app only counts these for the free answer, so leave out the answers themselves.
      const usage = await db.select({ id: grxndTutorUsageTable.id, createdAt: grxndTutorUsageTable.createdAt }).from(grxndTutorUsageTable)
         .where(solvedQuestions(user.userid!))
         .orderBy(desc(grxndTutorUsageTable.createdAt));
      return ok({ usage: plain(usage) });
   });
}

// Save a Solver result, like Solver.tsx does after generateUsingAi.
export async function POST (request: Request) {
   return authed(async () => {
      const { tutorResponse, imageUrl } = await readJson(request, z.object({
         tutorResponse: z.looseObject({}),
         // Marked work has no picture, and goes to tutor/diary.
         imageUrl: z.string().min(1),
      }));
      const saved = await addTutorUsage(tutorResponse as unknown as SolverResponse, imageUrl);
      if (!saved) return fail("server_error", "Couldn't save that answer.");
      return ok({ ok: true }, { status: 201 });
   });
}
