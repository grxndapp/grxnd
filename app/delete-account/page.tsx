import { dalRequireAuthRedirect } from "@/dal/helpers";
import DeleteAccountPage from "./DeleteAccountPage";
import { Metadata } from "next";

export async function generateMetadata (): Promise<Metadata> {
   return { title: "Delete Account" }
}

export default async function DeleteAccount () {
   await dalRequireAuthRedirect();
   return <DeleteAccountPage />;
}