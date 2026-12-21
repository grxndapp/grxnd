"use server"
import { dalDbOperation, dalRequireSubscribedAuth } from "@/dal/helpers"
import { db } from "@/db"
import { grxndHuntGiveawayTable } from "@/db/schemas"
import { hashPwd } from "@/utils/uuid"
import { and, eq, gt, sql } from "drizzle-orm"

export async function getUserGrxndHuntStatus () {
   const status = await dalRequireSubscribedAuth(user =>
      dalDbOperation(async () => {
         const res = await db.select()
            .from(grxndHuntGiveawayTable)
            .where(eq(grxndHuntGiveawayTable.userid, user.userid!))
            .limit(1);
         
         if (res.length > 0) {
            return res[0]
         } else {
            const [result] = await db.insert(grxndHuntGiveawayTable)
               .values({
                  userid: user.userid!,
                  triesLeft: 3,
                  answers: ""
               })
               .onConflictDoNothing({
                  target: grxndHuntGiveawayTable.userid
               })
               .returning();
            
            return result;
         }
      })
   )

   return status.success ? (status.data ?? null) : null;
}

type AddGrxndHuntAnswersParams = {
   instagramUser: string;
   firstWord: string;
   secondWord: string;
   thirdWord: string;
   fourthCode: string;
}

export async function addGrxndHuntAnswers ({ instagramUser, firstWord, secondWord, thirdWord, fourthCode }: AddGrxndHuntAnswersParams) {
   const answers = `${instagramUser} ${firstWord} ${secondWord} ${thirdWord} ${fourthCode}`.toUpperCase();
   const actualAnswers = `${firstWord} ${secondWord} ${thirdWord} ${fourthCode}`.toUpperCase();
   const correctAnswerHashed = "6d660d00f8baa927ee5dcb63eb1c7954df5db34b"
   const isUserCorrect = hashPwd(actualAnswers) == correctAnswerHashed;

   const status = await dalRequireSubscribedAuth(user =>
      dalDbOperation(async () => {
         const res = await db.update(grxndHuntGiveawayTable)
            .set({
               answers: sql`concat_ws(' ', NULLIF(${grxndHuntGiveawayTable.answers}, ''), ${answers}::text)`,
               triesLeft: sql`${grxndHuntGiveawayTable.triesLeft} - 1`,
               updatedAt: new Date(),
               correctAnswerAt: isUserCorrect
                  ? sql`COALESCE(${grxndHuntGiveawayTable.correctAnswerAt}, NOW())`
                  : grxndHuntGiveawayTable.correctAnswerAt
            })
            .where(and(
               eq(grxndHuntGiveawayTable.userid, user.userid!),
               gt(grxndHuntGiveawayTable.triesLeft, 0),
               sql`NOW() < '2027-01-01T12:00:00Z'::timestamptz`
            ));
         
         return res.rowCount === 1;
      })
   )

   return status.success ? (status.data ?? null) : null;
}