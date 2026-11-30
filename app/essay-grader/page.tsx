import { Metadata } from "next";
import EssayGraderPage from "./EssayGraderPage";
import { dalRequireAuthRedirect } from "@/dal/helpers";

export async function generateMetadata (): Promise<Metadata> {
   return { title: "Essay Grader" }
}

export default async function EssayGrader () {
   await dalRequireAuthRedirect();
   return <EssayGraderPage />;
}