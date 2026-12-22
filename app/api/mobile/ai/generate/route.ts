import { z } from "zod";
import { generateUsingAi } from "@/app/actions/ai";
import { authed, ok, readJson } from "@/lib/mobile/http";

// Same as calling generateUsingAi() from the web. Returns its { success, data, error } as is.
// file = a private Blob uploaded through POST /api/mobile/uploads.
const schema = z.object({
   prompt: z.string().min(1).max(200_000),
   file: z.object({ pathname: z.string().min(1), name: z.string().min(1) }).optional(),
   imageUrl: z.url().optional(),
   responseFormat: z.record(z.string(), z.unknown()).optional(),
   customModel: z.string().optional(),
});

export const maxDuration = 300; // AI calls can be slow; GUESS at a sensible Vercel limit

export async function POST (request: Request) {
   return authed(async () => {
      const body = await readJson(request, schema);
      return ok(await generateUsingAi(body));
   });
}
