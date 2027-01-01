import { z } from "zod";
import { LmsError } from "@/lib/lms/errors";
import { isLmsAction, runLms } from "@/lib/lms/service";
import { SHOW_CONNECT_UNI } from "@/lib/lms/show";
import { ApiError, authed, ok, readJson } from "@/lib/mobile/http";

const schema = z.object({ action: z.string(), input: z.unknown() });

// Every request about a student's uni platform, from the app (Bearer token) and the website (cookie, through lib/lms/client.ts).
export async function POST (request: Request) {
   return authed(async user => {
      if (!SHOW_CONNECT_UNI) throw new ApiError("not_found", "Connecting your uni isn't available yet.");
      const { action, input } = await readJson(request, schema);
      if (!isLmsAction(action)) throw new ApiError("bad_request", "Update Grxnd to use this.");
      try {
         return ok(await runLms({ userid: user.userid!, email: user.email! }, action, input ?? {}));
      } catch (error) {
         if (error instanceof LmsError) throw new ApiError("bad_request", error.message);
         throw error;
      }
   }, { subscriber: true });
}
