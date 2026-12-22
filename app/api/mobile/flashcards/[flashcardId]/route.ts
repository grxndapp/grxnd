import { deleteFlashcard } from "@/app/actions/flashcards";
import { authed, fail, ok } from "@/lib/mobile/http";

export async function DELETE (_request: Request, { params }: { params: Promise<{ flashcardId: string }> }) {
   return authed(async () => {
      const { flashcardId } = await params;
      const deleted = await deleteFlashcard(flashcardId);
      if (!deleted) return fail("not_found", "Flashcards not found.");
      return ok({ ok: true });
   });
}
