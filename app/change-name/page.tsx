import { dalRequireAuthRedirect } from "@/dal/helpers";
import { Metadata } from "next";
import ChangeNamePage from "./ChangeNamePage";

export async function generateMetadata (): Promise<Metadata> {
   return { title: "Change Name" }
}

export default async function ChangeName () {
   const user = await dalRequireAuthRedirect();
   return <ChangeNamePage currentName={user.name} />;
}
