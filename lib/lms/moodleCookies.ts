import "server-only";
import crypto from "crypto";
import { cookies } from "next/headers";
import { EncryptJWT, jwtDecrypt } from "jose";

/**
 * While Moodle is a test page, the connection lives in an encrypted cookie in the student's own
 * browser instead of the database. Passwords are never kept, only the token or calendar link Moodle gives out.
 */

const CONNECTION = "grxnd_moodle";
const SIGN_IN = "grxnd_moodle_signin";
const DAY = 60 * 60 * 24;

type ConnectedSite = { userid: string; site: string; siteName: string };
export type SavedConnection = ConnectedSite & (
   | { token: string; studentId: number; studentName: string; calendar?: undefined }
   | { calendar: string }
);
export type StartedSignIn = { userid: string; site: string; siteName: string; passport: string };

function key () {
   const secret = process.env.NEXTAUTH_SECRET;
   if (!secret) throw new Error("Missing NEXTAUTH_SECRET");
   return crypto.createHash("sha256").update(`${secret}:grxnd-moodle`).digest();
}

async function save (name: string, value: Record<string, unknown>, seconds: number) {
   const sealed = await new EncryptJWT(value)
      .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
      .setAudience(name)
      .setExpirationTime(`${seconds}s`)
      .encrypt(key());
   (await cookies()).set(name, sealed, {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: seconds,
   });
}

/** Only opens for the Grxnd account that made it, in case two people share a computer. */
async function read<T extends { userid: string }> (name: string, userid: string): Promise<T | null> {
   const sealed = (await cookies()).get(name)?.value;
   if (!sealed) return null;
   try {
      const { payload } = await jwtDecrypt(sealed, key(), { audience: name });
      return payload.userid === userid ? payload as unknown as T : null;
   } catch {
      return null;
   }
}

export const saveConnection = (value: SavedConnection) => save(CONNECTION, value, 30 * DAY);
export const readConnection = (userid: string) => read<SavedConnection>(CONNECTION, userid);
export const saveSignIn = (value: StartedSignIn) => save(SIGN_IN, value, 60 * 30);
export const readSignIn = (userid: string) => read<StartedSignIn>(SIGN_IN, userid);
export const forgetSignIn = async () => { (await cookies()).delete(SIGN_IN); };
export const forgetConnection = async () => { (await cookies()).delete(CONNECTION); };
