'use client'
import "@/styles/paywall.css"
import { useEffect, useState } from "react";
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { ArrowRight, Bell, Check, Crown, UserRoundCog } from 'lucide-react';
import { BiSolidZap } from "react-icons/bi";
import { CustomRawIcon } from "@/components/Icons/Icon";
import { useModal } from "@/components/Modal/ModalContext";
import Spacing from '@/components/Spacing/Spacing';
import SubscribeButton from "@/components/SubscribeButton/SubscribeButton";
import AppWrapper from "@/components/AppWrapper/AppWrapper";
import { AnimatePresence, motion } from "framer-motion";
import { CustomIconUrls } from "@/lib/icons";
import { FillInTheBlankIllustration, NotesIllustration, QuizIllustration } from "@/components/StudyMethodIcons/StudyMethodIcons";
import { EyebrowIconContainerStyles, NormalCardStyles } from "@/styles-extra/styles";
import StudyMethodCard from "@/components/StudyMethodCard/StudyMethodCard";
import Card from "@/components/Card/Card";
import ProUpgradeCta from "@/components/ProUpgradeCta/ProUpgradeCta";

const optInGrxndFreeUsageKey = "grxnd-free-use-opt-in"

export default function NonSubHomePage ({ welcomeString }: { welcomeString: string }) {
   const router = useRouter();
   const { data: session } = useSession();
   const { showModal, close } = useModal();
   const studyMethodIconSize = 40;
   const [useGrxndFree, setUseGrxndFree] = useState(false);

   function handleUseGrxndFree() {
      if (window.localStorage) {
         window.localStorage.setItem(optInGrxndFreeUsageKey, "1");
         setUseGrxndFree(true);
      }
   }

   function handleShowUpgradeModal () {
      showModal({
         content: <div className="box full pd-1 pdx-1"><ProUpgradeCta /></div>,
      })
   }

   useEffect(() => {
      if (window.localStorage) {
         const rawOptInValue = window.localStorage.getItem(optInGrxndFreeUsageKey);
         const optedIn = rawOptInValue ? (rawOptInValue == "1") : false;
         setUseGrxndFree(optedIn);
      }
   }, [])

   return (
      <AppWrapper>
         <AnimatePresence mode="wait" initial={false}>
            <motion.div
               key={useGrxndFree ? "opted-in" : "not-opted"}
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -10 }}
               transition={{ duration: 0.4, ease: [.08,.37,.4,.89] }}
            >
               {useGrxndFree ? (<>
                  <div className="box full h-full mw-1200">
                     <div className="box full">
                        <div className="box full mb-1 dfb align-center justify-center">
                           <CustomRawIcon url={CustomIconUrls.WelcomeIcon} size={100} />
                        </div>
                        <div className="text-l full dfb wrap gap-5 align-center justify-center">
                           Hello, 
                           <span className="text-l bold-700 fit accent-color-gradient-dark-text">{session?.user?.name}</span>
                        </div>
                        <div className="text-xxs full pd-05 text-center">{welcomeString}</div>
                     </div>
                     <Spacing />

                     <div className="box full pd-15 dfb justify-center wrap gap-10">
                        <StudyMethodCard
                           icon={<FillInTheBlankIllustration size={studyMethodIconSize} />}
                           onClick={() => router.push(`/grxnd-tutor`)}
                           title="Grxnd Tutor"
                           description="Take a photo and it solves any problem with step by step solutions"
                        />
                        <StudyMethodCard
                           icon={<NotesIllustration size={studyMethodIconSize} />}
                           onClick={() => router.push(`/essay-grader`)}
                           title="Essay Grader"
                           description="Helps you grade your essays before submitting"
                        />
                        <StudyMethodCard
                           icon={<QuizIllustration size={studyMethodIconSize} />}
                           onClick={() => router.push(`/exam-ready-score`)}
                           title="Exam Ready Score"
                           description="Check to see how ready you are for your exam"
                        />
                        <StudyMethodCard
                           icon={<NotesIllustration size={studyMethodIconSize} />}
                           onClick={() => router.push(`/lab-grader`)}
                           title="Lab Grader"
                           description="Helps you grade any type of lab report"
                        />
                     </div>

                     <div className="box full pd-15 dfb justify-center">
                        <Card styles={{ ...NormalCardStyles, maxWidth: "600px" }}>
                           <div className="box full dfb column gap-10">
                              <div className="box" style={EyebrowIconContainerStyles}>
                                 <Bell size={20} fill="white" />
                              </div>
                              <div className="box full dfb column">
                                 <div className="text-s full bold-600">Complete your Grxnd Journey</div>
                                 <div className="text-xs full grey-5">Let's get you fully locked in and ready! One more step!</div>
                              </div>
                              <div className="box full">
                                 <button className="xxs pd-13 pdx-2 accent-hover radius-20" onClick={handleShowUpgradeModal}>
                                    <ArrowRight size={17} /> Grxnd Pro!
                                 </button>
                              </div>
                           </div>
                        </Card>
                     </div>

                     <Spacing size={4} />
                  </div>
               </>) : (<>
                  <div className="paywall-container">
                     <div className="box full">
                        <div className="upgrade-pill"><BiSolidZap size={17} /> UPGRADE</div>
                     </div>
                     <div className="text-xxl bold-700 full pd-1 line-height-12">
                        <span className="accent-color">{session?.user?.name}</span>,<br />We've got a deal for you.
                     </div>
                     {/* <div className="text-xxs full text-left pd-05">Join <b>100+ people</b> on <b className="accent-color">Grxnd</b> and study better using AI</div> */}
                     <Spacing />

                     <div className="box full dfb align-center gap-15">
                        <div className="strikethrough-price text-sm bold-600"><span style={{color:"black"}}>£10.99</span></div>
                        <div className="text-s accent-color bold-600">64% discount!</div>
                     </div>
                     <div className="box full pd-05">
                        <div className="text-xxb full bold-700 line-height-10">£3.99</div>
                        <div className="text-xxs grey-5 line-height-10">per month</div>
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

                     <div className="box full pd-1 dfb column gap-10 mw-500 align-center">
                        {/* <div className="text-xxxs grey-5 line-height-10 full text-center">The price stays £3.99/month, if you unlock now!</div> */}
                        <SubscribeButton>
                           <div className="box full dfb column align-center">
                              <span className="text-xs full bold-600 dfb justify-center align-center gap-5"><Crown size={17} /> Unlock Grxnd Pro !</span>
                              <div className="text-t full bold-500" style={{ opacity: 0.8 }}>Discounted</div>
                           </div>
                        </SubscribeButton>
                        <button className="xxs pd-15 full radius-20 accent-color-50" onClick={handleUseGrxndFree}>
                           <div className="box full dfb column align-center">
                              <span className="text-xs full bold-600 dfb justify-center align-center gap-5"><Crown size={17} /> Use Grxnd Free !</span>
                              <div className="text-t full bold-500" style={{ opacity: 0.8 }}>No Fun Studying</div>
                           </div>
                        </button>
                     </div>
                     <Spacing size={7} />
                  </div>
               </>)}
            </motion.div>
         </AnimatePresence>
      </AppWrapper>
   )
}
