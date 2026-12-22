import { z } from "zod";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { flashcardsTable } from "@/db/schemas";
import { createFlashcard } from "@/app/actions/flashcards";
import { authed, fail, ok, plain, query, readJson } from "@/lib/mobile/http";

// GET /flashcards?subject=Higher%20Physics (subjectInformation, optional)
export async function GET (request: Request) {
   return authed(async user => {
      const subject = query(request).get("subject");
      const flashcards = await db.select().from(flashcardsTable).where(and(
         eq(flashcardsTable.userid, user.userid!),
         subject ? eq(flashcardsTable.subjectInformation, subject) : undefined,
      )).orderBy(desc(flashcardsTable.createdAt));
      return ok({ flashcards: plain(flashcards) });
   }, { subscriber: true });
}

export async function POST (request: Request) {
   return authed(async () => {
      const body = await readJson(request, z.object({
         subjectInformation: z.string().min(1),
         flashcardJson: z.string().min(1),
         noteid: z.string().optional(),
         topic: z.string().optional(),
      }));
      const flashcard = await createFlashcard(body.subjectInformation, body.flashcardJson, body.noteid, body.topic);
      if (!flashcard) return fail("server_error", "Couldn't save your flashcards. Please try again.");
      return ok({ flashcard: plain(flashcard) }, { status: 201 });
   });
}
