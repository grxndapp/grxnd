import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/app/actions/user";
import { trackServerError } from "@/lib/tracking";

// Shared plumbing for the /api/mobile routes.
// Success: plain JSON body. Failure: { error, code } with a 4xx/5xx status.

export type ErrorCode =
   | "bad_request" | "unauthorized" | "subscription_required" | "forbidden"
   | "not_found" | "conflict" | "google_account" | "too_many_attempts" | "server_error";

const statusFor: Record<ErrorCode, number> = {
   bad_request: 400, unauthorized: 401, subscription_required: 403, forbidden: 403,
   not_found: 404, conflict: 409, google_account: 409, too_many_attempts: 429, server_error: 500,
};

export function ok<T> (data: T, init?: ResponseInit) {
   return NextResponse.json(data, init);
}

export function fail (code: ErrorCode, error: string, status = statusFor[code]) {
   return NextResponse.json({ error, code }, { status });
}

export class ApiError extends Error {
   constructor (public code: ErrorCode, message: string) { super(message); }
}

export type MobileUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

type Options = {
   /** Mirror the web pages that are behind Grxnd Pro (dalRequireSubscriber). */
   subscriber?: boolean;
   admin?: boolean;
};

function isNextRedirect (err: unknown) {
   const digest = (err as { digest?: unknown })?.digest;
   return typeof digest === "string" && digest.startsWith("NEXT_REDIRECT");
}

/** Run a handler with no signed-in user required. */
export async function publicRoute (handler: () => Promise<Response>) {
   try {
      return await handler();
   } catch (err) {
      return handleError(err);
   }
}

/**
 * Run a handler for a signed-in user. The user comes from the Bearer token
 * (or the web cookie), through the same getCurrentUser() the server actions use,
 * so calling those actions inside the handler works unchanged.
 */
export async function authed (handler: (user: MobileUser) => Promise<Response>, options: Options = {}) {
   let userid: string | undefined;
   try {
      const user = await getCurrentUser();
      userid = user?.userid;
      if (!user) return fail("unauthorized", "Please sign in again.");
      if (options.admin && user.user_role === "user") return fail("forbidden", "You do not have permission to do this.");
      if (options.subscriber && !user.is_subscribed) return fail("subscription_required", "This needs Grxnd Pro.");
      return await handler(user);
   } catch (err) {
      return handleError(err, userid);
   }
}

async function handleError (err: unknown, userid?: string) {
   if (err instanceof ApiError) return fail(err.code, err.message);
   if (err instanceof z.ZodError) {
      return fail("bad_request", err.issues.map(i => `${i.path.join(".") || "body"}: ${i.message}`).join("; "));
   }
   // Some DAL helpers call redirect() (for example to /home for non-subscribers).
   if (isNextRedirect(err)) return fail("subscription_required", "This needs Grxnd Pro.");
   console.error("[mobile-api]", err);
   await trackServerError(err, "App API", userid);
   return fail("server_error", "Something went wrong. Please try again.");
}

export async function readJson<T extends z.ZodType> (request: Request, schema: T): Promise<z.infer<T>> {
   let body: unknown;
   try {
      body = await request.json();
   } catch {
      throw new ApiError("bad_request", "Body must be JSON.");
   }
   return schema.parse(body);
}

export function query (request: Request) {
   return new URL(request.url).searchParams;
}

/** Plain-JSON copy (dates become ISO strings), same as sanitise() on the web. */
export function plain<T> (value: T): T {
   return JSON.parse(JSON.stringify(value));
}
