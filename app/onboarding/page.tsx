import { redirect } from "next/navigation";
import { getCurrentUser } from "../actions/user";
import OnboardingPage from "./OnboardingPage";

export default async function Onboarding () {
   const currentUser = await getCurrentUser();

   if (currentUser == null) redirect("/sign-in");
   if (currentUser.onboarded) redirect("/home");

   // Only what the page needs: everything passed here is sent to the browser.
   return <OnboardingPage user={{ name: currentUser.name, is_subscribed: currentUser.is_subscribed }} />
}