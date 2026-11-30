import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions"
import SignInForm from "./SignInForm";
import { Metadata } from "next";

export async function generateMetadata (): Promise<Metadata> {
   return { title: "Sign In" }
}

export default async function SignInPage () {
   const session = await getServerSession(authOptions);
   if (session?.user) {
      redirect("/home");
   } else {
      return <SignInForm />;
   }
}
