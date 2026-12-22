import { extractPdfText } from "@/app/actions/extras";
import { authed, fail, ok } from "@/lib/mobile/http";

// multipart/form-data with a "file" field. Same as extractPdfText() used by the essay input.
export async function POST (request: Request) {
   return authed(async () => {
      const form = await request.formData().catch(() => null);
      const file = form?.get("file");
      if (!(file instanceof File)) return fail("bad_request", "Send a PDF in the \"file\" field.");
      if (file.size > 20 * 1024 * 1024) return fail("bad_request", "That PDF is over 20 MB.");
      const text = await extractPdfText(file);
      if (text === false) return fail("bad_request", "Couldn't read that PDF.");
      return ok({ text });
   });
}
