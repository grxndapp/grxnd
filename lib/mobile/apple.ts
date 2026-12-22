import { createRemoteJWKSet, importPKCS8, jwtVerify, SignJWT } from "jose";

// Sign in with Apple for the phone app: checks Apple's token, and disconnects the
// account from Apple when someone deletes their Grxnd account (Apple requires both).
const APPLE = "https://appleid.apple.com";
const appleKeys = createRemoteJWKSet(new URL(`${APPLE}/auth/keys`));

/** Must match ios.bundleIdentifier in the app's app.json. */
const BUNDLE_ID = process.env.APPLE_BUNDLE_ID ?? "app.grxnd.mobile";

export async function verifyAppleIdentityToken (identityToken: string) {
   const { payload } = await jwtVerify(identityToken, appleKeys, { issuer: APPLE, audience: BUNDLE_ID });

   const verified = payload.email_verified === true || payload.email_verified === "true";
   if (typeof payload.email !== "string" || !verified) return null;
   return { email: payload.email.toLowerCase() };
}

/**
 * Disconnect Sign in with Apple. `authorizationCode` is a fresh one from the phone.
 * Needs APPLE_TEAM_ID, APPLE_KEY_ID and APPLE_PRIVATE_KEY (the .p8 file's text).
 */
export async function revokeAppleAccess (authorizationCode: string) {
   const { APPLE_TEAM_ID: teamId, APPLE_KEY_ID: keyId, APPLE_PRIVATE_KEY: privateKey } = process.env;
   if (!teamId || !keyId || !privateKey) {
      console.warn("[apple] APPLE_TEAM_ID, APPLE_KEY_ID or APPLE_PRIVATE_KEY is not set, so access was not revoked");
      return false;
   }

   // Vercel may store the key's line breaks as \n.
   const key = await importPKCS8(privateKey.replace(/\\n/g, "\n"), "ES256");
   const clientSecret = await new SignJWT({})
      .setProtectedHeader({ alg: "ES256", kid: keyId })
      .setIssuer(teamId).setSubject(BUNDLE_ID).setAudience(APPLE)
      .setIssuedAt().setExpirationTime("5m")
      .sign(key);

   const post = (path: string, params: Record<string, string>) => fetch(`${APPLE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: BUNDLE_ID, client_secret: clientSecret, ...params }),
   });

   const tokenRes = await post("/auth/token", { grant_type: "authorization_code", code: authorizationCode });
   const { refresh_token } = await tokenRes.json().catch(() => ({})) as { refresh_token?: string };
   if (!tokenRes.ok || !refresh_token) {
      console.error("[apple] could not exchange the authorization code", tokenRes.status);
      return false;
   }

   const revokeRes = await post("/auth/revoke", { token: refresh_token, token_type_hint: "refresh_token" });
   if (!revokeRes.ok) console.error("[apple] revoke failed", revokeRes.status);
   return revokeRes.ok;
}
