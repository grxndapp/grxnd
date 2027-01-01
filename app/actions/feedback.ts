"use server"
import { dalDbOperation, dalRequireAuth, dalRequireSubscribedAuth } from "@/dal/helpers";
import { getCurrentUser } from "./user";
import { db } from "@/db";
import { feedbackTable } from "@/db/schemas";
import { desc, eq, sql } from "drizzle-orm";
import { formatMilliseconds } from "@/utils/date";

export async function canSendFeedback () {
   try {
      const user = await getCurrentUser();
      if (!user) {
         return {
            canSend: false,
            reason: "Please sign in to send your feedback"
         }
      }

      const lastUserFeedback = await dalDbOperation(async () => {
         const [res] = await db
            .select({ createdAt: feedbackTable.createdAt }).from(feedbackTable)
            .where(eq(feedbackTable.userid, user.userid))
            .orderBy(desc(feedbackTable.createdAt))
            .limit(1);
         
         return { lastUserFeedback: res };
      })

      if (lastUserFeedback.success) {
         if (!lastUserFeedback.data.lastUserFeedback) {
            return {
               canSend: true,
               reason: "Has not sent a feedback."
            };
         } else {
            const lastUserFeedbackDate = new Date(lastUserFeedback.data.lastUserFeedback.createdAt);
            const currentDate = new Date();
            const sevenDays = 7 * 24 * 60 * 60 * 1000;
            if (lastUserFeedbackDate.getTime() < (currentDate.getTime() - sevenDays)) {
               return {
                  canSend: true,
                  reason: "Has not sent a feedback in the last seven days."
               };
            } else {
               const allowedDate = new Date(lastUserFeedbackDate.getTime() + sevenDays);
               return {
                  canSend: false,
                  reason: `You can send your next feedback after ${formatMilliseconds(allowedDate.getTime())}.`
               };
            }
         }
      } else {
         return {
            canSend: false,
            reason: "You cannot send feedback at this time. Please check again later."
         };
      }
   } catch (err) {
      console.error(err);
      return {
         canSend: false,
         reason: "You cannot send feedback at this time. Please check again later."
      };
   }
}


// The website form stops at 500. The app's API allows up to 5000.
const maxFeedbackLength = 5000;

/** Anyone with an account can send feedback, free or Pro. Reading and voting on the board is Pro only. */
export async function userCreateFeedback (feedback: string) {
   try {
      const text = typeof feedback == "string" ? feedback.trim() : "";
      if (text == "") return { sent: false, error: "Please enter your feedback" };
      if (text.length > maxFeedbackLength) return {
         sent: false,
         error: `Too many characters. Max ${maxFeedbackLength} characters.`
      };

      const user = await getCurrentUser();
      if (!user) return {
         sent: false,
         error: "Please sign in!"
      };

      const canUserSendFeedback = await canSendFeedback();
      if (!canUserSendFeedback.canSend) return {
         sent: false,
         error: canUserSendFeedback.reason
      };

      const addedFeedback = await dalRequireAuth(user => 
         dalDbOperation(async () => {
            const res = await db
               .insert(feedbackTable)
               .values({ userid: user.userid!, feedback: text });
            
            return res.rowCount === 1;
         })
      );

      return addedFeedback.success && addedFeedback.data
         ? { sent: true, error: undefined }
         : { sent: false, error: "You cannot send feedback at this time. Please check again later." };
   } catch (err) {
      console.error(err);
      return {
         sent: false,
         error: "You cannot send feedback at this time. Please check again later."
      };
   }
}

export async function upvoteFeedback (feedbackId: string, accumulator: number) {
   try {
      // One vote up, or one vote taken back
      if (accumulator !== 1 && accumulator !== -1) return false;

      const user = await getCurrentUser();
      if (!user) return false;

      const addedFeedbackUpVote = await dalRequireSubscribedAuth(user => 
         dalDbOperation(async () => {
            const res = await db
               .update(feedbackTable)
               .set({ votes: sql`${feedbackTable.votes} + ${accumulator}` })
               .where(eq(feedbackTable.feedbackId, feedbackId));
            
            return res.rowCount === 1;
         })
      );

      return addedFeedbackUpVote.success ? addedFeedbackUpVote.data : false;
   } catch (err) {
      console.error(err);
      return false;
   }
}

export async function getAllRecentFeedback () {
   try {
      const user = await getCurrentUser();
      if (!user) return false;

      const allRecentFeedback = await dalRequireSubscribedAuth(user => 
         dalDbOperation(async () => {
            return await db
               .select().from(feedbackTable)
               .where(eq(feedbackTable.resolved, false))
               .orderBy(desc(feedbackTable.createdAt));
         })
      );

      return allRecentFeedback.success ? allRecentFeedback.data : false;
   } catch (err) {
      console.error(err);
      return false;
   }
}