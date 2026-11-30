import { dalRequireAuthRedirect } from "@/dal/helpers";
import SettingsPage from "./SettingsPage";
import { Metadata } from "next";

export async function generateMetadata (): Promise<Metadata> {
   return { title: "Settings" }
}

export default async function Settings () {
   const user = await dalRequireAuthRedirect();
   return <SettingsPage user={JSON.parse(JSON.stringify(user))} />;
}