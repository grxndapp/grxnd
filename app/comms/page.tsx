import { redirect } from "next/navigation";
import { dalRequireAuthRedirect } from "@/dal/helpers";
import { getAllRecentFeedback } from "../actions/feedback";
import { sanitise } from "@/utils/extractJson";
import { Metadata } from "next";
import LoadingPage from "./loading";
import CommunityFeedbackPage from "./CommunityFeedbackPage";

export async function generateMetadata (): Promise<Metadata> {
   return { title: "Community Feedback" }
}

export default async function page() {
   const user = await dalRequireAuthRedirect();

   // Reading what others said is part of Pro. Everyone can send their own.
   if (!user.is_subscribed) redirect("/feedback");

   const feedbacks = await getAllRecentFeedback();

   if (feedbacks) {
      return <CommunityFeedbackPage feedbacks={sanitise(feedbacks)} />
   } else {
      return <LoadingPage />
   }
}
