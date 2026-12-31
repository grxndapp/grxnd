"use server"
import { db } from "@/db";
import { usersTable } from "@/db/schemas";
import { paidAccess } from "@/lib/paidAccess";
import { eq } from "drizzle-orm";

export async function setUserAccessById (userId: string, access: boolean) {
   try {
      const updatedAccess = await db
         .update(usersTable)
         .set(paidAccess(access))
         .where(eq(usersTable.userid, userId))
      
      return updatedAccess.rowCount === 1;
   } catch (err) {
      console.error(err);
      return false;
   }
}
