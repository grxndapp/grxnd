import { deleteSubjectFolder } from "@/app/actions/folder";
import { authed, fail, ok } from "@/lib/mobile/http";

export async function DELETE (_request: Request, { params }: { params: Promise<{ folderId: string }> }) {
   return authed(async () => {
      const { folderId } = await params;
      const deleted = await deleteSubjectFolder(folderId);
      if (!deleted) return fail("not_found", "Folder not found.");
      return ok({ ok: true });
   }, { subscriber: true });
}
