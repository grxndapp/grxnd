import { db } from "@/db";
import { profileCharactersTable } from "@/db/schemas";
import { eq } from "drizzle-orm";

/** The colour someone picked for their character, or null. A problem here only means a blue one, so it never stops a page. */
export async function getCharacterColour (userid: string): Promise<string | null> {
   try {
      const [row] = await db.select({ colour: profileCharactersTable.colour }).from(profileCharactersTable)
         .where(eq(profileCharactersTable.userid, userid)).limit(1);
      return row?.colour ?? null;
   } catch {
      return null;
   }
}
