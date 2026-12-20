import { redirect } from "next/navigation";
import { getCurrentUser } from "../actions/user";
import { sanitise } from "@/utils/extractJson";
import OnboardingPage from "./OnboardingPage";

export default async function Onboarding () {
   const currentUser = await getCurrentUser();

   if (currentUser == null) redirect("/sign-in");
   if (currentUser.onboarded) redirect("/home");

   return <OnboardingPage user={sanitise(currentUser)} />
}