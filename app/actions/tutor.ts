"use server"
import { dalRequireAuth, dalDbOperation } from "@/dal/helpers";
import { db } from "@/db";
import { grxndTutorUsageTable } from "@/db/schemas";
import { uuid } from "@/utils/uuid";

export async function addTutorUsage (tutorResponse: SolverResponse, imageUrl: string) {
   try {
      const result = await dalRequireAuth((user) => 
         dalDbOperation(async () => {
            const res = await db.insert(grxndTutorUsageTable).values({
               userid: user.userid!,
               imageUrl,
               tutorUsageId: uuid(),
               lastTutorResponse: JSON.stringify(tutorResponse),
            });
            return res.rowCount === 1;
         })
      );

      return result.success ? result.data : false;
   } catch (err) {
      console.error(err);
      return false;
   }
}