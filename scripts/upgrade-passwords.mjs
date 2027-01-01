// Puts the strong format around every old password at once, without knowing the passwords.
// Run it ONCE THE NEW SITE IS LIVE, from the website folder. Running it again does no harm:
//    node --env-file=.env scripts/upgrade-passwords.mjs
import { randomBytes, scryptSync } from "crypto";
import { neon } from "@neondatabase/serverless";

// The same settings as lib/passwords.ts.
const COST = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

const sql = neon(process.env.DATABASE_URL);
const users = await sql`select id, password from users where password ~ '^[0-9a-f]{40}$'`;
console.log(`${users.length} old passwords to upgrade`);

let done = 0;
for (const { id, password } of users) {
   const salt = randomBytes(16).toString("hex");
   const saved = `scrypt-sha1$${salt}$${scryptSync(password, salt, 32, COST).toString("hex")}`;
   // Skips anyone who signed in or changed their password in the meantime.
   const updated = await sql`update users set password = ${saved} where id = ${id} and password = ${password} returning id`;
   done += updated.length;
   if (done % 50 === 0) console.log(`${done} done`);
}
console.log(`Finished. ${done} upgraded.`);
