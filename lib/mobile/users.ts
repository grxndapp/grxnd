import { db } from "@/db";
import { scoresTable, userOnboardingTable } from "@/db/schemas";
import { eq } from "drizzle-orm";
import { getCharacterColour } from "@/lib/characterColour";
import { issueMobileToken } from "./token";

type UserRow = {
   userid: string | null;
   name: string | null;
   email: string | null;
   oauth_provider: string | null;
   user_role: string | null;
   is_subscribed: boolean | null;
   onboarded: boolean | null;
   createdAt: Date | null;
};

export function toMobileUser (user: UserRow) {
   return {
      userid: user.userid!,
      name: user.name ?? "",
      email: user.email ?? "",
      image: "/user-def.png", // same default avatar the website's session uses
      createdAt: user.createdAt ? new Date(user.createdAt).toISOString() : null,
      oauthProvider: user.oauth_provider,
      role: (user.user_role ?? "user") as "user" | "admin",
      isSubscribed: Boolean(user.is_subscribed),
      onboarded: Boolean(user.onboarded),
   };
}

export async function authPayload (user: UserRow) {
   const token = await issueMobileToken({ userid: user.userid!, email: user.email! });
   return { token, user: toMobileUser(user) };
}

export async function mePayload (user: UserRow) {
   const [[score], [personality], characterColour] = await Promise.all([
      db.select({ score: scoresTable.score }).from(scoresTable)
         .where(eq(scoresTable.userid, user.userid!)).limit(1),
      db.select({
         studentType: userOnboardingTable.studentType,
         subject: userOnboardingTable.subject,
         subjectLevel: userOnboardingTable.subjectLevel,
         goal: userOnboardingTable.goal,
         targetGrade: userOnboardingTable.targetGrade,
         motivation: userOnboardingTable.motivation,
         milestone: userOnboardingTable.milestone,
         studyBlocker: userOnboardingTable.studyBlocker,
         confidence: userOnboardingTable.confidence,
         studyDays: userOnboardingTable.studyDays,
         sessionMinutes: userOnboardingTable.sessionMinutes,
      }).from(userOnboardingTable).where(eq(userOnboardingTable.userid, user.userid!)).limit(1),
      getCharacterColour(user.userid!),
   ]);

   return {
      user: { ...toMobileUser(user), characterColour },
      score: score?.score ?? 0,
      personality: personality ?? null,
   };
}
