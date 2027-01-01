import { NextAuthOptions } from "next-auth";
import { createUserAccountFromGoogleAuth } from "@/app/actions/user";
import { referralChannels, studentTypes } from "@/app/sign-in/onboardingUtil";
import { signInWithPassword, TOO_MANY_ATTEMPTS } from "@/lib/passwordSignIn";
import { cookies } from "next/headers";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";

function parseSignupData (raw: string | undefined): {referralChannel: ReferralChannel; studentType: StudentType;} | null {
   if (!raw) return null;

   try {
      const data = JSON.parse(decodeURIComponent(raw));
      if (!data || typeof data !== "object") return null;

      const allowedSources = referralChannels.map(c => c.channel);
      const allowedStudentTypes = studentTypes.map(s => s.studentType);

      if (!allowedSources.includes(data.referralChannel)) return null;
      if (!allowedStudentTypes.includes(data.studentType)) return null;

      return {
         referralChannel: data.referralChannel,
         studentType: data.studentType,
      };
   } catch {
      return null;
   }
}

export const authOptions: NextAuthOptions = {
   session: {
      strategy: "jwt"
   },
   providers: [
      GoogleProvider({
         clientId: process.env.GOOGLE_CLIENT_ID!,
         clientSecret: process.env.GOOGLE_CLIENT_SECRET!
      }),
      CredentialsProvider({
			name: "Credentials",
			credentials: {
				email: {},
				password: {}
			},
         async authorize (credentials) {
            const user = await signInWithPassword(credentials?.email ?? "", credentials?.password ?? "");
            if (user === TOO_MANY_ATTEMPTS) throw new Error(TOO_MANY_ATTEMPTS);
            if (!user) return null;

            return {
               id: user.userid!,
               email: user.email,
               name: user.name,
               image: `/user-def.png`,
            }
         }
      })
   ],
   callbacks: {
      async signIn({ user, account, profile }) {
         if (account?.provider !== "google") return true;
         if (!user.email) return false;

         const cookieStore = await cookies();
         const signupData = parseSignupData(cookieStore.get("grxnd_signup")?.value);

         const googleSignInUserAuth = await createUserAccountFromGoogleAuth({
            name: user.name!, email: user.email!,
            referralChannel: signupData?.referralChannel!, studentType: signupData?.studentType!
         })

         cookieStore.delete("grxnd_signup");
         return googleSignInUserAuth; // Allow sign in
      },
      // Never copy anything from the "update" trigger's session in here: it comes from the browser,
      // so anyone could put someone else's email in it and be signed in as them.
      jwt: async ({ user, token }) => ({ ...token, ...user })
   }
}