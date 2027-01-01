import type { LmsAction, LmsRequests } from "./types";

/** The website's requests about a student's uni platform. Its error messages are written for students. */
export async function lms<A extends LmsAction> (action: A, input: LmsRequests[A]["input"]): Promise<LmsRequests[A]["output"]> {
   let response: Response;
   let answer: any;
   try {
      response = await fetch("/api/mobile/lms", {
         method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, input }),
      });
      answer = await response.json();
   } catch {
      throw new Error("Couldn't reach Grxnd. Check your internet, then try again.");
   }
   if (!response.ok) throw new Error(answer?.error ?? "Something went wrong. Try again in a minute.");
   return answer;
}

export const messageOf = (error: unknown) => error instanceof Error ? error.message : "Something went wrong. Try again in a minute.";
