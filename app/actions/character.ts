"use server"
import { db } from "@/db";
import { profileCharactersTable } from "@/db/schemas";
import { isCharacterColour } from "@/lib/character";
import { getCurrentUser } from "./user";

/** Saves the colour of the signed-in person's character. */
export async function changeCharacterColour (colour: string): Promise<boolean> {
   try {
      const user = await getCurrentUser();
      if (!user?.userid || !isCharacterColour(colour)) return false;

      await db.insert(profileCharactersTable).values({ userid: user.userid, colour })
         .onConflictDoUpdate({ target: profileCharactersTable.userid, set: { colour } });
      return true;
   } catch (e) {
      console.error("Character colour not saved", e);
      return false;
   }
}
