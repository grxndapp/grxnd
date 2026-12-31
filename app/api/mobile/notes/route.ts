import { z } from "zod";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { notesTable } from "@/db/schemas";
import { addNoteToBackpack, addNoteToFolder, addNoteToNewFolder, deleteSubjectNotes } from "@/app/actions/note";
import { noteTitleOnly } from "@/lib/studyRows";
import { authed, fail, ok, plain, query, readJson } from "@/lib/mobile/http";

// GET /notes?folder=higher%20physics  (folder = notes.folder_code_name, optional)
// list=1 keeps only the title in noteJson, for pages that just list the notes.
export async function GET (request: Request) {
   return authed(async user => {
      const params = query(request);
      const folder = params.get("folder");
      const notes = await db.select().from(notesTable)
         .where(and(eq(notesTable.userid, user.userid!), folder ? eq(notesTable.folderCodeName, folder.toLowerCase()) : undefined))
         .orderBy(desc(notesTable.createdAt));
      return ok({
         notes: plain(params.get("list") === "1"
            ? notes.map(note => ({ ...note, noteJson: noteTitleOnly(note.noteJson) }))
            : notes),
      });
   }, { subscriber: true });
}

const createSchema = z.object({
   note: z.looseObject({ title: z.string() }),   // the NoteMaker JSON from ai/generate
   noteType: z.enum(["summary", "study"]).optional(),
   // Exactly one of these, like the web note makers:
   subject: z.string().optional(),          // addNoteToBackpack: e.g. "Higher Physics"
   folderCodeName: z.string().optional(),   // addNoteToFolder (existing folder)
   newFolder: z.string().optional(),        // addNoteToNewFolder
});

export async function POST (request: Request) {
   return authed(async () => {
      const body = await readJson(request, createSchema);
      const note = body.note as unknown as NoteMaker;

      const noteid = body.newFolder
         ? await addNoteToNewFolder(note, body.newFolder, body.noteType)
         : body.folderCodeName
            ? await addNoteToFolder(note, body.folderCodeName, body.noteType)
            : body.subject
               ? await addNoteToBackpack(note, body.subject, body.noteType)
               : null;

      if (noteid === null) return fail("bad_request", "Send subject, folderCodeName or newFolder.");
      if (!noteid) return fail("server_error", "Couldn't save your note. Please try again.");
      return ok({ noteid }, { status: 201 });
   });
}

// Bulk delete: { noteIds: [...] }
export async function DELETE (request: Request) {
   return authed(async user => {
      const { noteIds } = await readJson(request, z.object({ noteIds: z.array(z.string()).min(1) }));
      // Only delete notes this user owns (the action also checks).
      const owned = await db.select({ id: notesTable.noteid }).from(notesTable)
         .where(and(eq(notesTable.userid, user.userid!), inArray(notesTable.noteid, noteIds)));
      if (owned.length !== noteIds.length) return fail("not_found", "Some of those notes weren't found.");
      const deleted = await deleteSubjectNotes(noteIds);
      return ok({ ok: deleted });
   }, { subscriber: true });
}
