import { z } from "zod";
import { addGrxndHuntAnswers, getUserGrxndHuntStatus } from "@/app/actions/grxndHuntGiveaway";
import { authed, fail, ok, readJson } from "@/lib/mobile/http";

// The Grxnd Hunt giveaway (app/giveaway on the web). Pro only, like the web page.
const ENDS_AT = "2027-01-01T12:00:00Z";

/** The web stores every try as "INSTAGRAM W1 W2 W3 CODE" in one string. This lists W1..CODE per try. */
function previousAnswers (answers: string | null | undefined) {
   const values = answers?.trim().split(/\s+/).filter(Boolean) ?? [];
   const out: string[] = [];
   for (let i = 0; i + 4 < values.length; i += 5) out.push(values.slice(i + 1, i + 5).join(" "));
   return out;
}

export async function GET () {
   return authed(async () => {
      const status = await getUserGrxndHuntStatus();
      if (!status) return fail("server_error", "Couldn't load the Grxnd Hunt. Please try again.");
      return ok({ triesLeft: status.triesLeft, previousAnswers: previousAnswers(status.answers), endsAt: ENDS_AT });
   }, { subscriber: true });
}

export async function POST (request: Request) {
   return authed(async () => {
      const body = await readJson(request, z.object({
         instagramUser: z.string().trim().min(1),
         firstWord: z.string().trim().min(1),
         secondWord: z.string().trim().min(1),
         thirdWord: z.string().trim().min(1),
         fourthCode: z.string().trim().min(1),
      }));
      if (Date.now() >= Date.parse(ENDS_AT)) return fail("forbidden", "The Grxnd Hunt is Over");
      const updated = await addGrxndHuntAnswers(body);
      if (!updated) return fail("server_error", "Failed to send your submission to Grxnd. Please try again later.");
      const status = await getUserGrxndHuntStatus();
      return ok({ triesLeft: status?.triesLeft ?? 0, previousAnswers: previousAnswers(status?.answers) });
   }, { subscriber: true });
}
