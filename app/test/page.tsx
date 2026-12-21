import AppWrapper from "@/components/AppWrapper/AppWrapper"
import FullNoteViewer from "@/components/NoteViewer/FullNoteViewer";
import OnboardingAnimationsDemo from "@/components/Onboarding/OnboardingAnimationsDemo";
import QuizStudyLoader from "../onboarding/QuizStudyLoader";
import OnboardingPointsCelebration, { PointsCounter } from "../onboarding/OnboardingPointsCelebration";
import Surprise300Points from "../onboarding/Surprise300Points";


export default async function page() {

   return (
		<AppWrapper>
         <Surprise300Points />
      {/* <QuizStudyLoader />
      <OnboardingAnimationsDemo /> */}
		</AppWrapper>
    )
}
