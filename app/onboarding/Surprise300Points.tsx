'use client'
import {  motion, type Variants } from "framer-motion";
import { useState } from "react";
import { HomePageCardStyles } from "@/styles-extra/styles";
import { FeedbackLoader } from "@/components/Onboarding/GrxndOnboardingLoaders";
import OnboardingPointsCelebration from "./OnboardingPointsCelebration"
import Card from "@/components/Card/Card";
import Countdown from "@/components/Onboarding/Countdown";

const container: Variants = {
   hidden: { opacity: 0 },
   visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
   }
};

export default function Surprise300Points() {
   const [showSurprise, setShowSurprise] = useState(false);

   return (<>
      {showSurprise ? (
         <motion.div
            variants={container}
            initial="hidden"
            animate="visible"
            className="box full dfb column align-center"
         >
            <OnboardingPointsCelebration />
            <div className="box full pd-1">
               <div className="text-xb full text-center bold-700 accent-color-gradient-dark-text">
                  Welcome to Grxnd!
               </div>
               <div className="text-s bold-500 full text-center">
                  You've earned your first 300 points.
               </div>
            </div>
            <div className="box full pd-1 dfb column align-center gap-20">
               <Card styles={HomePageCardStyles}>
                  <div className="box full dfb column gap-5">
                     <div className="text-s bold-500 full text-center">Also, here's your <b className="accent-color">first word</b></div>
                     <div className="text-b full text-center bold-700 accent-color-gradient-dark-text">"MOG"</div>
                     <div className="text-xxs full text-center error-text">Do not forget it, I'm not showing you again</div>
                  </div>
               </Card>
            </div>
         </motion.div>
      ) : (
         <motion.div
            variants={container}
            initial="hidden"
            animate="visible"
            className="box full dfb column align-center justify-center"
         >
            <FeedbackLoader size={206} />
            <div className="text-xb full text-center bold-700 accent-color-gradient-dark-text">
               Wait, I have a surprise for you!
            </div>
            <Countdown onComplete={() => setShowSurprise(true)} />
         </motion.div>
      )}
   </>)
}
