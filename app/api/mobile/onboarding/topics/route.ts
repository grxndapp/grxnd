import { subjectTopics } from "@/utils/subjects";
import { ok, publicRoute, query } from "@/lib/mobile/http";

// ?subject=math&level=higher, the same keys the web onboarding uses.
export async function GET (request: Request) {
   return publicRoute(async () => {
      const params = query(request);
      const subject = params.get("subject") ?? "";
      // The onboarding sends advanced_higher / higher / national_5; the topic list uses camelCase.
      const levelKeys: Record<string, string> = { advanced_higher: "advancedHigher", higher: "higher", national_5: "national5" };
      const rawLevel = params.get("level") ?? "";
      const level = levelKeys[rawLevel] ?? rawLevel;
      const topics = (subjectTopics as Record<string, Record<string, string[]>>)[subject]?.[level] ?? [];
      return ok({ topics });
   });
}
