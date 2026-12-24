import { revalidatePath } from "next/cache";

/**
 * Call after a quiz, note or study plan is saved. The browser keeps pages the student has already
 * visited and shows them again on Back, so this makes it load them fresh instead.
 */
export function studyPagesChanged () {
   revalidatePath("/backpack");
}
