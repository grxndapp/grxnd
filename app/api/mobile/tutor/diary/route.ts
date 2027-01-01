import { saveTutorWork } from "@/app/actions/tutor";
import { authed, fail, ok, readJson } from "@/lib/mobile/http";
import { getTutorDiary } from "@/lib/tutorDiary";
import { tutorWorkShape } from "@/lib/tutorWork";

// Grxnd Tutor's diary: everything they've had solved or marked.
export async function GET () {
   return authed(async user => ok({ entries: await getTutorDiary(user.userid!) }));
}

// Keeps a marked essay or lab report, so it can be opened from the diary.
export async function POST (request: Request) {
   return authed(async () => {
      const saved = await saveTutorWork(await readJson(request, tutorWorkShape));
      if (!saved) return fail("server_error", "Couldn't save that.");
      return ok({ ok: true }, { status: 201 });
   });
}
