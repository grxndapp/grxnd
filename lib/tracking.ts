import { headers } from "next/headers";
import { after } from "next/server";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { errorReportsTable, usageEventsTable } from "@/db/schemas";
import { bearerToken } from "@/lib/mobile/token";
import { onboardingEvent, onboardingStepNames, type OnboardingStep } from "@/lib/onboardingSteps";
import { getToday } from "@/utils/date";

// Usage and errors for /admin/stats. Server only. Nothing here may ever break what the user is
// doing, so every function catches its own problems. Signed-out visitors aren't tracked.

export type Platform = "app" | "website";
export type UsageEvent =
   | "opened" | "paywall_seen" | "purchase_started" | "purchase_completed"
   | "trial_started" | "trial_paid" | "trial_left"
   | `onboarding_${OnboardingStep}`;
type ErrorKind = "crash" | "error";

/** Only the app sends a bearer token. The website signs in with a cookie. */
async function requestPlatform (): Promise<Platform> {
   return bearerToken((await headers()).get("authorization")) ? "app" : "website";
}

/** Saves that someone did something today. Doing it again the same day changes nothing. */
export async function recordUsage (userid: string, platform: Platform, event: UsageEvent) {
   try {
      await db.insert(usageEventsTable).values({ userid, platform, event, day: getToday() }).onConflictDoNothing();
   } catch (err) {
      console.error("[tracking] couldn't save usage", err);
   }
}

// "opened" is noted on every signed-in request, so remember who has been saved today.
let openedDay = "";
const openedToday = new Set<string>();

/** Saves that this user opened Grxnd today, after the response has been sent. */
export async function trackOpened (userid: string) {
   try {
      const platform = await requestPlatform();
      const today = getToday();
      if (openedDay !== today) { openedDay = today; openedToday.clear(); }

      const key = `${platform}:${userid}`;
      if (openedToday.has(key)) return;
      openedToday.add(key);
      after(() => recordUsage(userid, platform, "opened"));
   } catch (err) {
      console.error("[tracking] couldn't track an open", err);
   }
}

const MAX_ERRORS_A_DAY = 100;
const KEEP_ERRORS_FOR = sql`interval '90 days'`;

/** Takes out emails and ids, so nothing personal is saved and the same error always looks the same. */
function clean (text: string, maxLength: number) {
   return text
      .replace(/[^\s@"'(<=/]+@[^\s@"')>/]+\.[a-z]{2,}/gi, "[email]")
      .replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, "[id]")
      .replace(/\0/g, "")
      .trim().slice(0, maxLength);
}

/** Without what's after the "?", which can hold what someone typed. */
const cleanPage = (page: string) => clean(page.split(/[?#]/)[0], 200);

type ErrorReport = {
   platform: Platform; kind: ErrorKind; message: string;
   page?: string; details?: string; appVersion?: string; userid?: string | null;
};

export async function recordError ({ platform, kind, message, page = "", details = "", appVersion = "", userid = null }: ErrorReport) {
   // Errors while building the site on your own computer aren't something a student hit.
   if (process.env.NODE_ENV !== "production") return;
   try {
      // One person (or everyone signed out, together) can only add so many a day, so a loop can't fill the database.
      await db.batch([
         db.execute(sql`
            insert into ${errorReportsTable} (userid, platform, kind, message, page, details, app_version)
            select ${userid}::text, ${platform}::text, ${kind}::text, ${clean(message, 300) || "Unknown error"}::text,
               ${cleanPage(page)}::text, ${clean(details, 1500)}::text, ${clean(appVersion, 20)}::text
            where (
               select count(*) from ${errorReportsTable}
               where userid is not distinct from ${userid}::text and created_at > now() - interval '1 day'
            ) < ${MAX_ERRORS_A_DAY}
         `),
         db.execute(sql`delete from ${errorReportsTable} where created_at < now() - ${KEEP_ERRORS_FOR}`),
      ]);
   } catch (err) {
      console.error("[tracking] couldn't save an error", err);
   }
}

/**
 * What went wrong, without the user's data. A failed database query's own message lists everything
 * that was being saved, so only the query's first words and the database's reason are kept.
 */
function describeError (err: unknown) {
   if (!(err instanceof Error)) return { message: String(err), details: "" };
   const cause = err.cause instanceof Error ? err.cause : null;
   const failedQuery = err.message.startsWith("Failed query:");
   return {
      message: failedQuery ? `${err.message.split("\n")[0].slice(0, 80)}: ${cause?.message ?? "unknown reason"}` : err.message,
      // Only the lines saying where it happened, because the stack starts with the full message.
      details: ((failedQuery ? cause?.stack : null) ?? err.stack ?? "").split("\n").filter(line => /^\s+at /.test(line)).slice(0, 12).join("\n"),
   };
}

/** Saves an error that happened on the server while it was answering someone, after the response has been sent. */
export async function trackServerError (err: unknown, page: string, userid?: string | null) {
   try {
      const platform = await requestPlatform();
      after(() => recordError({ platform, kind: "error", page, userid, ...describeError(err) }));
   } catch (error) {
      console.error("[tracking] couldn't track an error", error);
   }
}

/** For errors Next.js catches itself, where there is no request to look at. See instrumentation.ts. */
export async function recordUncaughtError (err: unknown, page: string, authorization?: string) {
   await recordError({ platform: bearerToken(authorization) ? "app" : "website", kind: "crash", page, ...describeError(err) });
}

/** What the website and the app may send about themselves. Everything else is noted by the server. */
export const activityBody = z.union([
   z.object({ event: z.enum(["paywall_seen", "purchase_started", ...onboardingStepNames.map(onboardingEvent)]) }),
   z.object({ error: z.object({
      kind: z.enum(["crash", "error"]),
      message: z.string().max(5000),
      page: z.string().max(2000).default(""),
      details: z.string().max(20_000).default(""),
      appVersion: z.string().max(50).default(""),
   }) }),
]);

export async function saveActivity (userid: string, platform: Platform, body: z.infer<typeof activityBody>) {
   if ("event" in body) await recordUsage(userid, platform, body.event);
   else await recordError({ ...body.error, platform, userid });
}
