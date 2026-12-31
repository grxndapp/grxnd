import { z } from "zod";
import { generateUsingAi } from "@/app/actions/ai";
import { quizMakerPrompt } from "@/prompts/quizMaker";
import { ResponseFormats } from "@/prompts/responseFormats";
import { authed, fail, ok, readJson } from "@/lib/mobile/http";
import { titleCase } from "@/lib/str";

// Onboarding answers use keys like "national_5" and "computer_science". quizMakerPrompt now
// looks up the topic scope by "National 5" / "Computer Science", so turn the keys into names.
const levelNames: Record<string, string> = { national_5: "National 5", higher: "Higher", advanced_higher: "Advanced Higher" };
const toName = (key: string) => titleCase(key.replaceAll("_", " "));

// The short onboarding quiz, built exactly like OnboardingPage.handleCreateQuiz on the web.
export async function POST (request: Request) {
   return authed(async () => {
      const { subject, subjectLevel, topic } = await readJson(request, z.object({
         subject: z.string().min(1),
         subjectLevel: z.string().min(1),
         topic: z.string().min(1),
      }));

      const data = await generateUsingAi({
         prompt: quizMakerPrompt({
            subjectLevel: levelNames[subjectLevel] ?? toName(subjectLevel),
            subject: toName(subject),
            subjectTopic: topic,
            numberOfQuestions: 2, style: "mix",
         }),
         responseFormat: ResponseFormats.QuizMaker,
      });
      if (!data.success || !data.data?.quiz?.length) return fail("server_error", data.error ?? "Couldn't make your quiz. Please try again.");
      return ok({ quiz: data.data.quiz });
   });
}
