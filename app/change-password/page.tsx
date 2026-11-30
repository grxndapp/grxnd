import { dalRequireAuthRedirect } from "@/dal/helpers";
import { Metadata } from "next";
import ChangePasswordPage from "./ChangePasswordPage";

export async function generateMetadata (): Promise<Metadata> {
   return { title: "Change Password" }
}

export default async function ChangePassword () {
   await dalRequireAuthRedirect();
   return <ChangePasswordPage />;
}