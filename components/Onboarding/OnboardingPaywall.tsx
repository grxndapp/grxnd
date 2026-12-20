'use client'
import "@/styles/paywall.css"
import { ArrowRight, Check } from "lucide-react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { getStudyPersonality, type Answers } from "@/app/onboarding/studyPersonalityConfig"
import { motion } from "framer-motion"
import { pluralSuffixer, titleCase } from "@/lib/str"
import Spacing from "../Spacing/Spacing"
import SubscribeButton from "../SubscribeButton/SubscribeButton"
import React, { cloneElement } from "react"

type OnboardingPaywallProps = {
   answers: Answers;
   animations: Record<string, React.ReactNode>;
}

export default function OnboardingPaywall ({ answers, animations }: OnboardingPaywallProps) {
   const { data: session } = useSession();
   const router = useRouter();
   const SubjectIconBubbleAccent: React.CSSProperties = {
      width: "fit-content", aspectRatio: 1, borderRadius: "100%",
      background: "#b7b7ff", display: "flex", alignItems: "center",
      justifyContent: "center", padding: "8px"
   }

   const sessionMinutes = parseInt(answers['sessionMinutes'] as string)
   const studyDays = (answers['studyDays']?.length! ?? 0)

   const personalisedPlan = [
      `${answers['studyDays']?.length} ${pluralSuffixer('day', answers['studyDays']?.length!, 's')} study sessions every week`,
      `${answers['sessionMinutes']}-minute revision sessions`,
      `AI quizzes, notes and flashcards`,
      // `Target Grade is ${(answers['target_grade'] as string).toUpperCase()}`,
   ]
   
   const personality = getStudyPersonality(answers, session?.user?.name!);

   return (
      <div className="box full h-full dfb align-center justify-center">
         <div className="paywall-container" style={{ alignItems: "center" }}>
            <div className="box full dfb column align-center">
               <div className="text-l bold-700 full line-height-11 text-center accent-color-gradient-dark-text">
                  {titleCase(session?.user?.name!)}
               </div>
               <div className="text-xxs full text-center">Your plan is ready</div>
            </div>

            <div className="box full dfb align-center justify-center">
               <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{
                     type: "spring",
                     stiffness: 180,
                     damping: 12
                  }}
                  className="box full dfb justify-center"
               >
                  {cloneElement(animations[personality.animation] as any, { size: 100 })}
               </motion.div>
            </div>
            <Spacing />

            <div className="paywall-card">
               <div className="text-sm bold-700 accent-color-gradient-text mb-05">Your Plan</div>
               {personalisedPlan.map((planItem, index) => (
                  <div key={index} className="box full dfb align-center gap-10">
                     <div className="box full dfb align-center gap-15">
                        <div style={SubjectIconBubbleAccent}>
                           <Check size={15} />
                        </div>
                        <div className="text-xxxs bold-600 full line-height-13 pd-1">{planItem}</div>
                     </div>
                  </div>
               ))}
            </div>
            <Spacing />

            {/* <div className="paywall-card">
               {offers.map((offer, index) => (
                  <div key={index} className="box full dfb align-center gap-10">
                     <div className="box full dfb align-center gap-15">
                        <div style={SubjectIconBubbleAccent}>
                           <Check size={15} />
                        </div>
                        <div className="text-xxxs bold-600 full line-height-13 pd-1">{offer}</div>
                     </div>
                  </div>
               ))}
            </div>
            <Spacing /> */}
            

            {/* <div className="box full dfb align-center gap-15">
               <div className="strikethrough-price text-sm bold-600"><span style={{color:"black"}}>£10.99</span></div>
               <div className="text-s accent-color bold-600">64% discount!</div>
            </div> */}
            <div className="box full pd-05">
               <div className="text-b full bold-700 line-height-10">£0.99</div>
               <div className="text-xxxs grey-5 line-height-10">£0.99 for your first month</div>
               <div className="text-xxxs grey-5 line-height-10 mt-05">Then £3.99/month. Cancel anytime</div>
            </div>
            <Spacing />

            <div className="box full pd-1 dfb column gap-10 align-center">
               {/* <div className="text-xxxs grey-5 line-height-10 full text-center">The price stays £3.99/month, if you unlock now!</div> */}
               <SubscribeButton>
                  <div className="text-s full bold-600 dfb justify-center align-center gap-5">Unlock My Plan <ArrowRight size={17} strokeWidth={4} /></div>
               </SubscribeButton>
            </div>
            <Spacing size={3} />
         </div>
      </div>
   )
}
