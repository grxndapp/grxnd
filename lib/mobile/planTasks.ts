import type { StudySession } from "@/types/global2";

/**
 * Apps from before 31 Dec 2026 only know notes, quizzes and flashcards, and show every unfinished task as still to do.
 * Newer apps send this header. Sessions never need the tasks left out here to be completed.
 */
const PLANS_HEADER = "x-grxnd-plans";

export function sessionForApp<T extends Pick<StudySession, "tasks"> | null> (request: Request, session: T): T {
   if (!session || Number(request.headers.get(PLANS_HEADER)) >= 2) return session;
   return { ...session, tasks: session.tasks.filter(task => task.type !== "fitb" && !task.skipped) };
}
