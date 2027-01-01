import { get } from "@vercel/blob";
import { LmsError } from "@/lib/lms/errors";
import { lmsFile } from "@/lib/lms/service";
import { SHOW_CONNECT_UNI } from "@/lib/lms/show";
import { fileExtension, studyFileTypes } from "@/lib/lms/types";
import { ApiError, authed, fail } from "@/lib/mobile/http";

// Shows a student one of their own uni files, on the website (cookie) and in the app (Bearer token).
export async function GET (request: Request, { params }: { params: Promise<{ id: string }> }) {
   return authed(async user => {
      if (!SHOW_CONNECT_UNI) return fail("not_found", "Connecting your uni isn't available yet.");
      try {
         const { pathname, fileName } = await lmsFile({ userid: user.userid!, email: user.email! }, (await params).id);
         const blob = await get(pathname, { access: "private" });
         if (!blob?.stream) return fail("not_found", "This file isn't in Grxnd any more.");
         const type = fileExtension(fileName);
         // Every browser can show these two. The app (?show=1) can show Word and PowerPoint files as well.
         const shown = type === "pdf" || type === "txt" || new URL(request.url).searchParams.has("show");
         return new Response(blob.stream, {
            headers: {
               "Content-Type": type === "txt" ? "text/plain; charset=utf-8" : studyFileTypes[type] ?? "application/octet-stream",
               "Content-Disposition": `${shown ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(fileName)}`,
               "Cache-Control": "private, no-store",
               "X-Content-Type-Options": "nosniff",
            },
         });
      } catch (error) {
         if (error instanceof LmsError) throw new ApiError("not_found", error.message);
         throw error;
      }
   }, { subscriber: true });
}
