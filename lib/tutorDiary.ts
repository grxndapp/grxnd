import { and, desc, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { grxndTutorUsageTable } from "@/db/schemas";
import type { DiaryEntry } from "@/lib/tutorHome";

// Server only, and deliberately not a "use server" file: it trusts the userid it is given, so it
// must only be called with the signed-in user's own id.

/** Marked essays and lab reports share the table with solved questions, but have no picture. */
export const solvedQuestions = (userid: string) => and(eq(grxndTutorUsageTable.userid, userid), ne(grxndTutorUsageTable.imageUrl, ""));

/** Everything the tutor has ever done for them, newest first. */
export async function getTutorDiary (userid: string): Promise<DiaryEntry[]> {
   const work = await db.select().from(grxndTutorUsageTable).where(eq(grxndTutorUsageTable.userid, userid)).orderBy(desc(grxndTutorUsageTable.createdAt));
   return work.map(workEntry).filter(entry => entry !== null);
}

function workEntry (row: typeof grxndTutorUsageTable.$inferSelect): DiaryEntry | null {
   const saved = parse(row.lastTutorResponse);
   if (!saved) return null;
   const entry = { id: row.tutorUsageId, createdAt: row.createdAt.toISOString() };
   if (saved.kind === "essay") return { ...entry, kind: "essay", title: plainText(saved.title) || plainText(saved.essay) || "Your essay", score: outOfTen(saved.result?.grade) };
   if (saved.kind === "lab") return { ...entry, kind: "lab", title: plainText(saved.title) || "Your lab report", score: outOfTen(saved.result?.overall_score) };
   return { ...entry, kind: "solve", title: plainText(saved.question) || "Your question", score: null };
}

const outOfTen = (mark: unknown) => typeof mark === "number" ? Math.round(Math.min(Math.max(mark, 0), 10) * 10) : null;

function parse (json: string): any {
   try { return JSON.parse(json); } catch { return null; }
}

/** One short line with no markdown or maths code, for a title. */
export function plainText (text: unknown) {
   if (typeof text !== "string") return "";
   const plain = text.slice(0, 600)
      .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, "$1/$2")
      .replace(/\\(text|mathrm|mathbf|sqrt)\{([^{}]*)\}/g, (_, name, inside) => name === "sqrt" ? `√${inside}` : inside)
      .replace(/\\times/g, "×").replace(/\\div/g, "÷").replace(/\\pi/g, "π").replace(/\\theta/g, "θ").replace(/\\degree|\^\\circ|\^\{\\circ\}/g, "°")
      .replace(/\\[a-zA-Z]+/g, " ").replace(/\^\{?2\}?/g, "²").replace(/\^\{?3\}?/g, "³")
      .replace(/[$`*#\\{}]/g, "").replace(/\s+/g, " ").trim();
   return plain.length > 90 ? `${plain.slice(0, 89).trimEnd()}…` : plain;
}
