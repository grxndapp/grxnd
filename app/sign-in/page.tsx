import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions"
import SignInForm from "./SignInForm";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
   title: "Sign In",
   description: "Sign in to Grxnd or create your account, and get back to your study plan.",
   path: "/sign-in",
});

export default async function SignInPage () {
   const session = await getServerSession(authOptions);
   if (session?.user) {
      redirect("/home");
   } else {
      return <SignInForm />;
   }
}
