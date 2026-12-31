import { and, eq, exists, sql } from "drizzle-orm";
import { db } from "@/db";
import { studyPlansTable, studySessionsTable } from "@/db/schemas";
import { getToday } from "@/utils/date";

/**
 * A note or set of flashcards was deleted, so today's tasks stop pointing at it and offer to make a new one.
 * A session left with nothing in it goes too, so it's built again. Server only, NOT "use server": it trusts
 * the userid it is given. It never throws, because the material is already gone.
 */
export async function forgetDeletedMaterial (userid: string, id: string) {
   const mineToday = and(
      eq(studySessionsTable.day, getToday()),
      exists(db.select({ id: studyPlansTable.planId }).from(studyPlansTable)
         .where(and(eq(studyPlansTable.planId, studySessionsTable.planId), eq(studyPlansTable.userid, userid)))),
   );
   try {
      await db.batch([
         db.update(studySessionsTable).set({
            tasks: sql`(
               select jsonb_agg(case when item.task ->> 'openId' = ${id} then item.task - 'openId' else item.task end order by item.position)
               from jsonb_array_elements(${studySessionsTable.tasks}) with ordinality as item(task, position)
            )`,
            version: sql`${studySessionsTable.version} + 1`,
         }).where(and(mineToday, sql`${studySessionsTable.tasks} @> ${JSON.stringify([{ openId: id }])}::jsonb`)),
         db.delete(studySessionsTable).where(and(mineToday, sql`${studySessionsTable.tasks} = '[]'::jsonb`)),
      ]);
   } catch (err) {
      console.error("Could not update today's tasks after a deletion", err);
   }
}
