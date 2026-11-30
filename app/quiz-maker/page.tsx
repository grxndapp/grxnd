import { Metadata } from "next";
import QuizMakerPage from "./QuizMaker";
import { dalRequireSubscriber } from "@/dal/helpers";

export async function generateMetadata (): Promise<Metadata> {
   return { title: "Quiz Maker" }
}

export default async function QuizMaker () {
   await dalRequireSubscriber();
   return <QuizMakerPage />;
}