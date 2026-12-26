"use server"
import { dalDbOperation, dalRequireAdminAuth, dalRequireAuth } from "@/dal/helpers";
import { db } from "@/db";
import { feedbackTable, flashcardsTable, forgotPasswordTable, grxndHuntGiveawayTable, grxndTutorUsageTable, notesTable, quizzesTable, scoresTable, studyPlansTable, studySessionsTable, studyStreaksTable, subjectFoldersTable, userOnboardingTable, usersTable } from "@/db/schemas";
import { hashPwd, uuid } from "@/utils/uuid";
import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { cache } from "react";
import { getSessionEmail } from "@/lib/session"
import { cleanUserName, userNameProblem } from "@/lib/userName";
import ForgotPwdEmail from "@/emails/ForgotPwdEmail";
import WelcomeToGrxndEmail from "@/emails/WelcomeEmail";
import sendMail from "@/lib/sendMail";
import SuccessResetPasswordEmail from "@/emails/SuccessResetPasswordEmail";
import FreeSubscriptionTestEmail from "@/emails/FreeSubscriptionTestEmail";
import Stripe from "stripe";
import CreateAccountWelcomeEmail from "@/emails/CreateAccountWelcome";

// Use Stripe secret key from env
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

// One page can ask who the user is several times (access checks, title, data), so while a page is
// being built the answer is looked up once. Outside of pages it's looked up every time, as before.
const loadCurrentUser = cache(async (): Promise<User | null> => {
   try {
      const sessionEmail = await getSessionEmail();
      if (!sessionEmail) return null;

      const [user] = await db.select().from(usersTable).where(eq(usersTable.email, sessionEmail)).limit(1);
      
      return (user as User ?? null) as any;
   } catch (err) {
      return null;
   }
});

export async function getCurrentUser (): Promise<User | null> {
   return await loadCurrentUser();
}

type GetUserClientResult = {
   user: ClientUser | null;
   userScore: number | null;
   userPersona: UserPersonality | null;
}

export async function getUserClient (): Promise<GetUserClientResult> {
   try {
      const sessionEmail = await getSessionEmail();
      if (!sessionEmail) return { user: null, userPersona: null, userScore: null };

      const [user] = await db.select({
         userid: usersTable.userid,
         name: usersTable.name,
         email: usersTable.email,
         user_role: usersTable.user_role,
         is_subscribed: usersTable.is_subscribed,
      }).from(usersTable).where(eq(usersTable.email, sessionEmail)).limit(1);

      if (!user) return { user: null, userPersona: null, userScore: null };

      const [[userPersona], [userScore]] = await Promise.all([
         db.select({
            studentType: userOnboardingTable.studentType,
            goal: userOnboardingTable.goal,
            targetGrade: userOnboardingTable.targetGrade,
            motivation: userOnboardingTable.motivation,
            milestone: userOnboardingTable.milestone,
            studyBlocker: userOnboardingTable.studyBlocker,
            confidence: userOnboardingTable.confidence,
            studyDays: userOnboardingTable.studyDays,
            sessionMinutes: userOnboardingTable.sessionMinutes,
         }).from(userOnboardingTable).where(eq(userOnboardingTable.userid, user.userid!)).limit(1),
         db.select({
            score: scoresTable.score
         }).from(scoresTable).where(eq(scoresTable.userid, user.userid!)).limit(1),
      ]);

      // A new account has no onboarding answers yet, but it is still signed in.
      return { user: user as any, userPersona: (userPersona ?? null) as any, userScore: userScore?.score ?? 0 }
   } catch (err) {
      return { user: null, userPersona: null, userScore: null };
   }
}

export async function getCurrentUserScore (): Promise<number | null> {
   try {
      const sessionEmail = await getSessionEmail();
      if (!sessionEmail) return null;

      const [user] = await db.select().from(usersTable).where(eq(usersTable.email, sessionEmail)).limit(1);
      if (!user) return null;

      const [userScore] = await db.select().from(scoresTable).where(eq(scoresTable.userid, user.userid!)).limit(1);
      if (!userScore) return null;
      
      return userScore.score;
   } catch (err) {
      return null;
   }
}

export async function getUserByEmail (email: string): Promise<User | null> {
   try {
      const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
      return (user ?? null) as any;
   } catch (err) {
      return null;
   }
}

export async function manageUserSubscription (email: string, subscribe: boolean): Promise<boolean> {
   try {
      const result = await db
         .update(usersTable)
         .set({ is_subscribed: subscribe })
         .where(eq(usersTable.email, email));

      return (result.rowCount === 1);
   } catch (err) {
      return false;
   }
}

export async function sendUserForgotPasswordEmail (email: string): Promise<boolean> {
   try {
      const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
      
      if (user) {
         const [res] = await db.insert(forgotPasswordTable).values({
            userid: user.userid!
         }).returning({ id: forgotPasswordTable.forgottenPasswordCode });

         if (res) {
            const sentForgotPasswordEmail = await sendMail(
               user.email!, "Grxnd - Reset your Password",
               ForgotPwdEmail({ username: user.name!, code: res.id! })
            )

            return sentForgotPasswordEmail;
         } else {
            console.error("Failed to create forgotten password");
            return false;
         }
      } else {
         console.error("User not found");
         return false;
      }
   } catch (err) {
      console.error(err);
      return false;
   }
}

export async function createUserAccount (user: Omit<User, 'userid' | 'createdAt' | 'id' | 'oauth_provider' | 'user_role' | 'is_subscribed' | 'subscribedAt' | 'subscriptionEndedAt' | 'stripeCustomerId'>) {
   try {
      const userid = uuid();
      const allowUserCreation = await checkForNoExistingUser(user.email);
      if (allowUserCreation == "google-auth") return "google-auth";
      if (!allowUserCreation) return false;

      const customer = await stripe.customers.create({
         email: user.email,
         name: user.name,
      });

      if (!customer) {
         console.error("Failed to create stripe customer")
         return false;
      }

      const res = await db.insert(usersTable).values({
         userid,
         name: user.name,
         email: user.email.toLowerCase(),
         password: hashPwd(user.password),
         oauth_provider: "nv-credentials",
         user_role: "user",
         studentType: user.studentType ?? '',
         referralChannel: user.referralChannel ?? '',
         stripeCustomerId: customer.id,
         is_subscribed: false
      });
      const res2 = await db.insert(scoresTable).values({ userid, score: 0 });

      if (res.rowCount == 1 && res2.rowCount == 1) {
         await sendMail(user.email, "Welcome to Grxnd", CreateAccountWelcomeEmail({ username: user.name }))
      }

      return (res.rowCount == 1 && res2.rowCount == 1);
   } catch (e) {
      console.log("Failed to create user from credentials ");
      console.error(e);
      return false;
   }
}


type CreateUserAccountFromGoogleAuthParams = {
   email: string;
   name: string;
   referralChannel: ReferralChannel;
   studentType: StudentType;
}
export async function createUserAccountFromGoogleAuth (user: CreateUserAccountFromGoogleAuthParams) {
   try {
      const existingUser = await db.select().from(usersTable).where(eq(usersTable.email, user.email!)).limit(1);
      if (existingUser.length < 1) {
         const userid = uuid();
         const customer = await stripe.customers.create({
            email: user.email, name: user.name,
         });
   
         if (!customer) {
            console.error("Failed to create stripe customer")
            return false;
         }
         await db.insert(usersTable).values({
            userid,
            name: user.name,
            email: user.email?.toLowerCase(),
            oauth_provider: "google",
            password: hashPwd(`${user.name}${user.email}${Date.now()}`),
            user_role: "user",
            referralChannel: user.referralChannel ?? '',
            studentType: user.studentType ?? '',
            stripeCustomerId: customer.id,
            is_subscribed: false
         });
         await db.insert(scoresTable).values({ userid, score: 0 })
      }
      return true;
   } catch (e) {
      console.log("Failed to create user from google");
      console.error(e);
      return false;
   }
}

/** Saves a new name and returns it as it was saved, or false. */
export async function changeUserName (name: string): Promise<string | false> {
   try {
      const user = await getCurrentUser();
      if (!user?.userid) return false;

      const newName = cleanUserName(name);
      if (userNameProblem(newName)) return false;

      const result = await db.update(usersTable).set({ name: newName }).where(eq(usersTable.userid, user.userid));
      if (result.rowCount !== 1) return false;

      revalidatePath("/settings");
      return newName;
   } catch (e) {
      console.error(e);
      return false;
   }
}

export async function changeUserPassword (password: string) {
   try {
      const user = await getCurrentUser();
      if (user == null) return false;
      
      const hashed = hashPwd(password);
      const result = await db
         .update(usersTable)
         .set({ password: hashed })
         .where(
            and(
               eq(usersTable.userid, user.userid!),
               eq(usersTable.email, user.email!)
            )
         );
      return (result.rowCount === 1);
   } catch (e) {
      console.error(e);
      return false;
   }
}

export async function resetUserPassword (forgotPasswordCode: string, userid: string, password: string) {
   try {
      const hashed = hashPwd(password);
      const result = await db.update(usersTable).set({ password: hashed }).where(eq(usersTable.userid, userid));
      const result2 = await db.delete(forgotPasswordTable).where(eq(forgotPasswordTable.forgottenPasswordCode, forgotPasswordCode));

      const [user] = await db.select().from(usersTable).where(eq(usersTable.userid, userid)).limit(1);
      if (result.rowCount === 1 && result2.rowCount === 1 && user) {
         const sentResetPasswordSuccess = await sendMail(
            user.email!, "Grxnd - Successfully Reset your Password",
            SuccessResetPasswordEmail({ username: user.name! })
         )
         return sentResetPasswordSuccess;
      } else {
         console.error("Failed to create forgotten password");
         return false;
      }
   } catch (e) {
      console.error(e);
      return false;
   }
}

/** Deletes one user, everything they made and their Stripe customer. Callers check who is allowed to. */
async function removeUser (userid: string, stripeCustomerId: string | null) {
   // Stripe goes first: if it fails, nothing has been deleted yet and the user can try again.
   if (stripeCustomerId) {
      try {
         await stripe.customers.del(stripeCustomerId);
      } catch (e) {
         // Already deleted, or made with the other (test/live) Stripe key: there is nothing left to remove.
         const missing = e instanceof Stripe.errors.StripeError && e.code === "resource_missing";
         if (!missing) throw e;
      }
   }

   // A batch is one transaction, so either everything is deleted or nothing is.
   const results = await db.batch([
      db.delete(scoresTable).where(eq(scoresTable.userid, userid)),
      db.delete(quizzesTable).where(eq(quizzesTable.userid, userid)),
      db.delete(notesTable).where(eq(notesTable.userid, userid)),
      db.delete(feedbackTable).where(eq(feedbackTable.userid, userid)),
      db.delete(subjectFoldersTable).where(eq(subjectFoldersTable.userid, userid)),
      db.delete(forgotPasswordTable).where(eq(forgotPasswordTable.userid, userid)),
      db.delete(studyPlansTable).where(eq(studyPlansTable.userid, userid)),
      db.delete(studyStreaksTable).where(eq(studyStreaksTable.userid, userid)),
      db.delete(userOnboardingTable).where(eq(userOnboardingTable.userid, userid)),
      db.delete(grxndHuntGiveawayTable).where(eq(grxndHuntGiveawayTable.userid, userid)),
      db.delete(flashcardsTable).where(eq(flashcardsTable.userid, userid)),
      db.delete(grxndTutorUsageTable).where(eq(grxndTutorUsageTable.userid, userid)),
      db.delete(usersTable).where(eq(usersTable.userid, userid)),
   ]);

   return results[results.length - 1].rowCount === 1;
}

export async function deleteUserAccount () {
   try {
      const user = await getCurrentUser();
      if (!user?.userid) return false;
      return await removeUser(user.userid, user.stripeCustomerId);
   } catch (e) {
      console.error("Failed to delete account", e);
      return false;
   }
}

/** Deletes the chosen users for good and returns the ones that were deleted. Admin accounts are always kept. */
export async function adminDeleteUsers (userids: string[]): Promise<string[]> {
   const result = await dalRequireAdminAuth(() =>
      dalDbOperation(async () => {
         const users = await db
            .select({ userid: usersTable.userid, stripeCustomerId: usersTable.stripeCustomerId })
            .from(usersTable)
            .where(and(inArray(usersTable.userid, userids), eq(usersTable.user_role, "user")));

         // One at a time, so if one fails the others are still deleted properly.
         const deleted: string[] = [];
         for (const user of users) {
            try {
               if (await removeUser(user.userid!, user.stripeCustomerId)) deleted.push(user.userid!);
            } catch (e) {
               console.error("Failed to delete user", user.userid, e);
            }
         }
         return deleted;
      })
   );

   const deleted = result.success ? result.data : [];
   if (deleted.length > 0) revalidatePath("/admin");
   return deleted;
}

export async function checkForNoExistingUser (email: string): Promise<boolean | 'google-auth'> {
   try {
      const users = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase()));
      if (users.length < 1) {
         return true;
      } else {
         if (users[0].oauth_provider === "google") return "google-auth";
         return false;
      }
   } catch (e) {
      return false;
   }
}

export async function adminUpgradeUserSubscription (targetUserId: string, userEmail: string, username: string, subscribe: boolean) {
   try {
      const upgraded = await dalRequireAdminAuth(async user => 
         await dalDbOperation(async () => {
            const res = await db
               .update(usersTable).set({ is_subscribed: subscribe })
               .where(eq(usersTable.userid, targetUserId));
            
            return (res.rowCount == 1)
         })
      )

      if (upgraded.success && upgraded.data) {
         if (subscribe) {
            const sent = await sendMail(
               userEmail, "I have a gift for you",
               FreeSubscriptionTestEmail({ username })
            );
            return sent;
         }
         return true;
      } else {
         return false;
      }
   } catch (e) {
      console.error(e);
      return false;
   }
}