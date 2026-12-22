import { recentQuizzes, scoreAndRank } from "@/lib/mobile/score";
import { authed, ok } from "@/lib/mobile/http";

// Data for app/my-score. The app works out the level with calculateLevel().
export async function GET () {
   return authed(async user => {
      const [{ score, rank }, quizzes] = await Promise.all([scoreAndRank(user.userid!), recentQuizzes()]);
      return ok({ score, rank, recentQuizzes: quizzes });
   }, { subscriber: true });
}
