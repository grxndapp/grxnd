import { and, between, count, desc, eq, gt, sql, sum } from "drizzle-orm";
import { db } from "@/db";
import { quizzesTable, scoresTable, usersTable } from "@/db/schemas";
import { getWeekRange } from "@/utils/date";
import { subjectInfo } from "./subjects";

// Queries from app/profile/page.tsx and the old leaderboard page.

export async function scoreAndRank (userid: string) {
   const [[current], [ahead]] = await Promise.all([
      db.select({ points: scoresTable.score }).from(scoresTable).where(eq(scoresTable.userid, userid)),
      db.select({ usersAhead: count() }).from(scoresTable)
         .where(gt(scoresTable.score, sql`(select coalesce(max(mine.score), 0) from ${scoresTable} mine where mine.userid = ${userid})`)),
   ]);
   return { score: current?.points ?? 0, rank: (ahead?.usersAhead ?? 0) + 1 };
}

/** The 4 latest quizzes. Pass a userid for that user's own (app/profile); without one it
 * lists every user's, like the old leaderboard page. */
export async function recentQuizzes (userid?: string) {
   const base = db.select({
      subject: quizzesTable.subject,
      subjectLevel: quizzesTable.subjectLevel,
      topic: quizzesTable.topic,
      scorePoints: quizzesTable.scorePoints,
   }).from(quizzesTable);
   const rows = await (userid ? base.where(eq(quizzesTable.userid, userid)) : base)
      .orderBy(desc(quizzesTable.createdAt)).limit(4);

   return rows.map(row => {
      const info = subjectInfo(row.subject ?? "", row.subjectLevel ?? "");
      return { topic: row.topic, subjectFullName: info.subjectFullName, color: info.color, scorePoints: row.scorePoints ?? 0 };
   });
}

export async function leaderboards () {
   const { start, end } = getWeekRange();

   const allTime = await db.select({
      userid: usersTable.userid, name: usersTable.name, score: scoresTable.score,
   }).from(usersTable)
      .innerJoin(scoresTable, eq(usersTable.userid, scoresTable.userid))
      .orderBy(desc(scoresTable.score))
      .limit(20);

   const thisWeek = await db.select({
      userid: usersTable.userid, name: usersTable.name, score: sum(quizzesTable.scorePoints).mapWith(Number),
   }).from(usersTable)
      .innerJoin(quizzesTable, and(eq(usersTable.userid, quizzesTable.userid), between(quizzesTable.createdAt, start, end)))
      .orderBy(desc(sum(quizzesTable.scorePoints)))
      .groupBy(usersTable.userid, usersTable.name)
      .limit(10);

   return { thisWeek, allTime };
}
