import { createHmac } from "crypto";
import { and, eq, inArray, lt, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db";
import { signInAttemptsTable, usersTable } from "@/db/schemas";
import { trackServerError } from "@/lib/tracking";
import { checkPassword, hashPassword } from "@/lib/passwords";

/** The website's sign-in form gets this as the error when someone has to wait. */
export const TOO_MANY_ATTEMPTS = "TOO_MANY_ATTEMPTS";
export const TOO_MANY_ATTEMPTS_MESSAGE = "Too many tries. Wait 15 minutes, or reset your password.";

const WINDOW = sql`now() + interval '15 minutes'`;

/** Wrong passwords allowed in 15 minutes. A whole school can share one internet address, so that limit is high. */
const LIMITS = { emailHere: 10, email: 50, address: 200 };

/** Scrambled, so the table holds no emails or internet addresses. */
const keyFor = (...parts: string[]) =>
   createHmac("sha256", process.env.NEXTAUTH_SECRET ?? "").update(parts.join("\n")).digest("hex");

async function attemptKeys (email: string) {
   const head = await headers();
   const address = (head.get("x-vercel-forwarded-for") ?? head.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
   return [
      { key: keyFor("email-here", email, address), limit: LIMITS.emailHere },
      { key: keyFor("email", email), limit: LIMITS.email },
      { key: keyFor("address", address), limit: LIMITS.address },
   ];
}
type AttemptKeys = Awaited<ReturnType<typeof attemptKeys>>;

/** Counts this try before checking the password, so many tries at the same moment all count. */
async function mayTry (keys: AttemptKeys) {
   try {
      const [, rows] = await db.batch([
         db.delete(signInAttemptsTable).where(lt(signInAttemptsTable.expiresAt, sql`now()`)),
         db.insert(signInAttemptsTable)
            // Always in the same order, so two sign-ins can't block each other.
            .values(keys.map(({ key }) => ({ key, attempts: 1, expiresAt: WINDOW })).sort((a, b) => a.key < b.key ? -1 : 1))
            .onConflictDoUpdate({ target: signInAttemptsTable.key, set: { attempts: sql`${signInAttemptsTable.attempts} + 1` } })
            .returning({ key: signInAttemptsTable.key, attempts: signInAttemptsTable.attempts }),
      ]);
      return keys.every(({ key, limit }) => (rows.find(row => row.key === key)?.attempts ?? 0) <= limit);
   } catch (err) {
      // A problem with counting must never lock everyone out.
      await trackServerError(err, "Sign-in limit");
      return true;
   }
}

/** They got it right, so this try shouldn't count towards any limit. */
async function forgetTry ([here, ...others]: AttemptKeys) {
   await db.batch([
      db.delete(signInAttemptsTable).where(eq(signInAttemptsTable.key, here.key)),
      db.update(signInAttemptsTable).set({ attempts: sql`greatest(${signInAttemptsTable.attempts} - 1, 0)` })
         .where(inArray(signInAttemptsTable.key, others.map(({ key }) => key))),
   ]);
}

/** After a password reset, so they can sign in with the new one straight away. */
export async function forgetWrongPasswords (email: string) {
   try {
      const [here, anywhere] = await attemptKeys(email.trim().toLowerCase());
      await db.delete(signInAttemptsTable).where(inArray(signInAttemptsTable.key, [here.key, anywhere.key]));
   } catch (err) {
      await trackServerError(err, "Sign-in limit"); // The password itself was changed.
   }
}

/** The user with this email and password, null if they don't match, or TOO_MANY_ATTEMPTS. For the website and the app. */
export async function signInWithPassword (typedEmail: string, password: string) {
   const email = typedEmail.trim().toLowerCase();
   if (!email || !password) return null;

   const keys = await attemptKeys(email);
   if (!(await mayTry(keys))) return TOO_MANY_ATTEMPTS;

   const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
   const { correct, outdated } = await checkPassword(password, user?.password ?? null);
   if (!correct) return null;

   try {
      await forgetTry(keys);
      // Not from your own computer: it shares the live database, and the live site may still be on older code.
      if (outdated && process.env.NODE_ENV === "production") {
         // Only if it hasn't been changed in the meantime.
         await db.update(usersTable).set({ password: await hashPassword(password) })
            .where(and(eq(usersTable.id, user.id), eq(usersTable.password, user.password!)));
      }
   } catch (err) {
      await trackServerError(err, "Sign-in"); // They still typed the right password.
   }
   return user;
}
