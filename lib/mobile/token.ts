import { SignJWT, jwtVerify } from "jose";
import crypto from "crypto";

// Bearer tokens for the mobile app. These are separate from the NextAuth
// session cookie that the website uses: different format, key and audience.
const ISSUER = "grxnd";
const AUDIENCE = "grxnd-mobile";
export const MOBILE_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

export type MobileTokenClaims = {
   userid: string;
   email: string;
};

function signingKey () {
   const secret = process.env.MOBILE_JWT_SECRET ?? process.env.NEXTAUTH_SECRET;
   if (!secret) throw new Error("Missing MOBILE_JWT_SECRET (or NEXTAUTH_SECRET)");
   // Derive a key just for mobile tokens so it never matches anything NextAuth signs.
   return crypto.createHash("sha256").update(`${secret}:grxnd-mobile-token`).digest();
}

export async function issueMobileToken (claims: MobileTokenClaims) {
   return await new SignJWT({ email: claims.email })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(claims.userid)
      .setIssuer(ISSUER)
      .setAudience(AUDIENCE)
      .setIssuedAt()
      .setExpirationTime(`${MOBILE_TOKEN_TTL_SECONDS}s`)
      .sign(signingKey());
}

export async function verifyMobileToken (token: string): Promise<MobileTokenClaims | null> {
   try {
      const { payload } = await jwtVerify(token, signingKey(), {
         issuer: ISSUER,
         audience: AUDIENCE,
         algorithms: ["HS256"],
      });
      if (typeof payload.sub !== "string" || typeof payload.email !== "string") return null;
      return { userid: payload.sub, email: payload.email };
   } catch {
      return null;
   }
}

export function bearerToken (authorization: string | null | undefined) {
   if (!authorization) return null;
   const [scheme, token] = authorization.trim().split(/\s+/);
   if (!scheme || scheme.toLowerCase() !== "bearer" || !token) return null;
   return token;
}
