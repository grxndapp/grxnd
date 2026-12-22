import { leaderboards, recentQuizzes, scoreAndRank } from "@/lib/mobile/score";
import { authed, ok } from "@/lib/mobile/http";

// Data for the leaderboard page (currently app/leaderboard copy on the web).
export async function GET () {
   return authed(async user => {
      const [{ score, rank }, quizzes, boards] = await Promise.all([
         scoreAndRank(user.userid!), recentQuizzes(), leaderboards(),
      ]);
      return ok({ score, rank, recentQuizzes: quizzes, ...boards });
   }, { subscriber: true });
}
