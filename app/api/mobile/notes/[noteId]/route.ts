import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { notesTable } from "@/db/schemas";
import { deleteSubjectNote, renameUserNote } from "@/app/actions/note";
import { authed, fail, ok, plain, readJson } from "@/lib/mobile/http";

type Ctx = { params: Promise<{ noteId: string }> };

export async function GET (_request: Request, { params }: Ctx) {
   return authed(async user => {
      const { noteId } = await params;
      const [note] = await db.select().from(notesTable)
         .where(and(eq(notesTable.userid, user.userid!), eq(notesTable.noteid, noteId))).limit(1);
      if (!note) return fail("not_found", "Note not found.");
      return ok({ note: plain(note) });
   }, { subscriber: true });
}

export async function PATCH (request: Request, { params }: Ctx) {
   return authed(async () => {
      const { noteId } = await params;
      const { noteName } = await readJson(request, z.object({ noteName: z.string().trim().min(1) }));
      const renamed = await renameUserNote(noteId, noteName);
      if (!renamed) return fail("not_found", "Note not found.");
      return ok({ ok: true });
   }, { subscriber: true });
}

export async function DELETE (_request: Request, { params }: Ctx) {
   return authed(async () => {
      const { noteId } = await params;
      const deleted = await deleteSubjectNote(noteId);
      if (!deleted) return fail("not_found", "Note not found.");
      return ok({ ok: true });
   }, { subscriber: true });
}
