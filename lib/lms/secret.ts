import "server-only";
import crypto from "crypto";

/** Locks the key a uni's platform gives us before it goes in the database. Changing NEXTAUTH_SECRET signs every student out of their uni. */
function key () {
   const secret = process.env.NEXTAUTH_SECRET;
   if (!secret) throw new Error("Missing NEXTAUTH_SECRET");
   return crypto.createHash("sha256").update(`${secret}:grxnd-lms`).digest();
}

/** `owner` is the user's id, so a locked key only opens for the student it belongs to. */
export function lock (value: string, owner: string) {
   const iv = crypto.randomBytes(12);
   const cipher = crypto.createCipheriv("aes-256-gcm", key(), iv).setAAD(Buffer.from(owner));
   const data = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
   return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64");
}

export function unlock (locked: string, owner: string): string | null {
   try {
      const bytes = Buffer.from(locked, "base64");
      const decipher = crypto.createDecipheriv("aes-256-gcm", key(), bytes.subarray(0, 12), { authTagLength: 16 })
         .setAAD(Buffer.from(owner)).setAuthTag(bytes.subarray(12, 28));
      return Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString("utf8");
   } catch {
      return null;
   }
}
