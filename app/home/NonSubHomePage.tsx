'use client'
import "@/styles/paywall.css"
import AppWrapper from "@/components/AppWrapper/AppWrapper";
import OnboardingPaywall from "@/components/Onboarding/OnboardingPaywall";
import { animations } from "../onboarding/OnboardingPage";
import { useUser } from "@/hooks/useUser";

// const optInGrxndFreeUsageKey = "grxnd-free-use-opt-in"

export default function NonSubHomePage ({ welcomeString }: { welcomeString: string }) {
   const { userPersonality } = useUser();
   return (
      <AppWrapper>
         <OnboardingPaywall
            answers={{
               'studyDays': userPersonality?.studyDays,
               'sessionMinutes': userPersonality?.sessionMinutes,
            } as any}
            animations={animations}
         />
      </AppWrapper>
   )
}
