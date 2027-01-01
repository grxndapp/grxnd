import {
   ApplicationLoader, AssessmentLoader, ChallengeLoader, ProcrastinationLoader, RecallLoader,
   StartingLoader, TimerLoader, WalkthroughCompleteLoader, WeekLoader
} from "../Onboarding/GrxndOnboardingLoaders";

const pictures = {
   timer: TimerLoader,
   week: WeekLoader,
   recall: RecallLoader,
   starting: StartingLoader,
   procrastination: ProcrastinationLoader,
   challenge: ChallengeLoader,
   application: ApplicationLoader,
   assessment: AssessmentLoader,
   celebrate: WalkthroughCompleteLoader,
};

export type PostArt = keyof typeof pictures;

/** The moving Grxnd book that goes with a post. */
export default function PostPicture ({ art, size }: { art: PostArt, size: number }) {
   const Picture = pictures[art];
   return <Picture size={size} className="blog-art" />
}
