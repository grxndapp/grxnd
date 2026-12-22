import { getServerSession } from "next-auth";
import { headers } from "next/headers";
import { authOptions } from "@/lib/authOptions";
import { bearerToken, verifyMobileToken } from "@/lib/mobile/token";

/**
 * Email of the signed-in user, or null.
 * The website's NextAuth cookie is checked first, so the web app behaves exactly
 * as before. If there is no cookie session, a mobile app Bearer token is accepted.
 */
export async function getSessionEmail (): Promise<string | null> {
   const session = await getServerSession(authOptions);
   if (session?.user?.email) return session.user.email;

   const token = bearerToken((await headers()).get("authorization"));
   if (!token) return null;

   const claims = await verifyMobileToken(token);
   return claims?.email ?? null;
}
