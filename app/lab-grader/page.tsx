import { dalRequireAuthRedirect } from "@/dal/helpers";
import { Metadata } from "next";
import LabGraderPage from "./LabGraderPage";

export async function generateMetadata (): Promise<Metadata> {
   return { title: "Lab Grader" }
}

export default async function LabGrader () {
   await dalRequireAuthRedirect();
   return <LabGraderPage />;
}