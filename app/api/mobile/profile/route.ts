import { recentQuizzes, scoreAndRank } from "@/lib/mobile/score";
import { authed, ok } from "@/lib/mobile/http";

// Data for the profile page (app/profile on the web, which replaced my-score).
// Unlike the old page, the recent quizzes are the user's own.
export async function GET () {
   return authed(async user => {
      const [{ score, rank }, quizzes] = await Promise.all([
         scoreAndRank(user.userid!), recentQuizzes(user.userid!),
      ]);
      return ok({ score, rank, recentQuizzes: quizzes });
   }, { subscriber: true });
}
