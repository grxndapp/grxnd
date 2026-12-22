import { getStudyStreak } from "@/app/actions/studyStreak";
import { authed, ok } from "@/lib/mobile/http";

export async function GET () {
   return authed(async () => ok(await getStudyStreak()));
}
