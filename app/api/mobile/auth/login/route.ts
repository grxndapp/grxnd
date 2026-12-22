import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { usersTable } from "@/db/schemas";
import { hashPwd } from "@/utils/uuid";
import { authPayload } from "@/lib/mobile/users";
import { fail, ok, publicRoute, readJson } from "@/lib/mobile/http";

// Same check as the NextAuth credentials provider in lib/authOptions.ts.
export async function POST (request: Request) {
   return publicRoute(async () => {
      const { email, password } = await readJson(request, z.object({
         email: z.string().trim().min(1),
         password: z.string().min(1),
      }));

      const [user] = await db.select().from(usersTable).where(and(
         eq(usersTable.email, email.toLowerCase()),
         eq(usersTable.password, hashPwd(password)),
      )).limit(1);

      if (!user) return fail("unauthorized", "Incorrect email or password.");
      return ok(await authPayload(user));
   });
}
