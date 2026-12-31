import type { Instrumentation } from "next";

// Next.js calls this when a page, action or API route fails on the server and nothing caught it.
export const onRequestError: Instrumentation.onRequestError = async (error, request) => {
   if (process.env.NEXT_RUNTIME !== "nodejs") return;
   const { recordUncaughtError } = await import("@/lib/tracking");
   const authorization = request.headers["authorization"];
   await recordUncaughtError(error, request.path, Array.isArray(authorization) ? authorization[0] : authorization);
};
