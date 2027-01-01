"use server"
import { dalRequireAuth, dalDbOperation } from "@/dal/helpers";
import { db } from "@/db";
import { grxndTutorUsageTable } from "@/db/schemas";
import { tutorWorkShape, type TutorWork } from "@/lib/tutorWork";
import { uuid } from "@/utils/uuid";

/** Keeps a marked essay or lab report in the diary. It has no picture, which is how solved questions are told apart. */
export async function saveTutorWork (work: TutorWork) {
   const checked = tutorWorkShape.safeParse(work);
   if (!checked.success) return false;
   return addTutorUsage(checked.data, "");
}

export async function addTutorUsage (tutorResponse: SolverResponse | TutorWork, imageUrl: string) {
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