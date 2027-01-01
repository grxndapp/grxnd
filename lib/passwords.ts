import { randomBytes, scrypt, timingSafeEqual } from "crypto";
import { hashPwd } from "@/utils/uuid";

// Passwords are saved as "<kind>$<salt>$<hash>", with a different salt for everyone.
//   scrypt        made from the password
//   scrypt-sha1   made from the old SHA-1 hash, by scripts/upgrade-passwords.mjs
// Anything without a "$" is an old SHA-1 hash. It still works, and is replaced the next time they sign in.

const KEY_LENGTH = 32;
/** Never change these: passwords that are already saved were made with them. */
const COST = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

const derive = (secret: string, salt: string) => new Promise<Buffer>((resolve, reject) =>
   scrypt(secret, salt, KEY_LENGTH, COST, (err, key) => err ? reject(err) : resolve(key))
);

export async function hashPassword (password: string) {
   const salt = randomBytes(16).toString("hex");
   return `scrypt$${salt}$${(await derive(password, salt)).toString("hex")}`;
}

/** Whether this is their password, and whether it should be saved again in the newest format. */
export async function checkPassword (password: string, saved: string | null): Promise<{ correct: boolean; outdated: boolean }> {
   if (!saved) return { correct: false, outdated: false };

   const [kind, salt, hash] = saved.split("$");
   const isNew = kind === "scrypt", isWrapped = kind === "scrypt-sha1";
   const expected = Buffer.from(isNew || isWrapped ? hash : saved, "hex");
   const actual = isNew ? await derive(password, salt)
      : isWrapped ? await derive(hashPwd(password), salt)
      : Buffer.from(hashPwd(password), "hex");

   return {
      correct: expected.length === actual.length && timingSafeEqual(expected, actual),
      outdated: !isNew,
   };
}
