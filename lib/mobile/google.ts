import { createRemoteJWKSet, jwtVerify } from "jose";

// Verifies a Google ID token from native Google Sign-In on the phone.
const googleKeys = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

function allowedAudiences () {
   // GUESS: the app may sign in with the web client ID, or with separate iOS/Android
   // client IDs. List any extra ones in GOOGLE_MOBILE_CLIENT_IDS (comma separated).
   return [
      process.env.GOOGLE_CLIENT_ID,
      ...(process.env.GOOGLE_MOBILE_CLIENT_IDS ?? "").split(","),
   ].map(id => id?.trim()).filter((id): id is string => Boolean(id));
}

export async function verifyGoogleIdToken (idToken: string) {
   const audience = allowedAudiences();
   if (audience.length === 0) throw new Error("No Google client IDs configured");

   const { payload } = await jwtVerify(idToken, googleKeys, {
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      audience,
   });

   if (typeof payload.email !== "string" || payload.email_verified !== true) return null;

   return {
      email: payload.email.toLowerCase(),
      name: typeof payload.name === "string" && payload.name ? payload.name : payload.email.split("@")[0],
   };
}
