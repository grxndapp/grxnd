"use client";
import "@/styles/onboarding.css"
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getOnboardingQuestions } from "@/components/Onboarding/onboardingQuestions";
import { ChevronLeft } from "lucide-react";
import {
   AfterHintLoader, ApplicationLoader, AssessmentLoader, ChallengeLoader, ExploringLoader,
   FeedbackLoader, NextLoader, ProcrastinationLoader, RecallLoader, StartingLoader, StudentLoader,
   SubjectLoader, TimerLoader, TopicLoader, TryAgainLoader, WalkthroughCompleteLoader, WeekLoader, WelcomeLoader
} from "@/components/Onboarding/GrxndOnboardingLoaders";
import { AnimatePresence, motion } from "framer-motion";
import { saveUserOnboarding } from "../actions/onboarding";
import { titleCase } from "@/lib/str";
import { toast } from "sonner";
import { StudyPersonality } from "./StudyPersonality";
import { generateUsingAi } from "../actions/ai";
import { quizMakerPrompt } from "@/prompts/quizMaker";
import { ResponseFormats } from "@/prompts/responseFormats";
import { trackOnboardingStep } from "@/lib/activity";
import type { OnboardingStep } from "@/lib/onboardingSteps";
import { scrollAllToTop } from "@/utils/ui";
import Spacing from "@/components/Spacing/Spacing";
import AppWrapper from "@/components/AppWrapper/AppWrapper";
import ProgressBar from "@/components/ProgressBar/ProgressBar";
import QuizStudyLoader from "./QuizStudyLoader";
import OnboardingQuizViewer from "./OnboardingQuizViewer";
import OnboardingPaywall from "@/components/Onboarding/OnboardingPaywall";
import FormProgressRing from "@/components/FormProgressRing/FormProgressRing";
import { useUser } from "@/hooks/useUser";
import { createStudyPlan } from "../actions/study-plan";
import Surprise300Points from "./Surprise300Points";
import { subjectCombinator } from "../subject/[level]/[subjectName]/clientHelper";
import { fullSubjectBreakDown } from "@/utils/subjects";

type Option = {
   value: string | number;
   label: string | React.ReactNode;
   description?: string;
   customInput?: string;
   placeholder?: string;
   min?: number;
   exclusive?: boolean;
};

type Field = {
   id: string;
   animation: string;
   question: string;
   description?: string;
   buttonLabel?: string | React.ReactNode;
   type?: string;
   optional?: boolean;
   hideFor?: string[];
   options: Option[];
};

type Question = Field & { screen: string; followUp?: Field };
type Answers = Record<string, string | string[] | undefined>;

const animationSize = 200;3
export const animations: Record<string, React.ReactNode> = {
   welcome: <WelcomeLoader size={animationSize} />,
   student: <StudentLoader size={animationSize} />,
   subject: <SubjectLoader size={animationSize} />,
   topic: <TopicLoader size={animationSize} />,
   assessment: <AssessmentLoader size={animationSize} />,
   week: <WeekLoader size={animationSize} />,
   timer: <TimerLoader size={animationSize} />,
   starting: <StartingLoader size={animationSize} />,
   recall: <RecallLoader size={animationSize} />,
   application: <ApplicationLoader size={animationSize} />,
   procrastination: <ProcrastinationLoader size={animationSize} />,
   challenge: <ChallengeLoader size={animationSize} />,
   exploring: <ExploringLoader size={animationSize} />,
   feedback: <FeedbackLoader size={animationSize} />,
   try_again: <TryAgainLoader size={animationSize} />,
   after_hint: <AfterHintLoader size={animationSize} />,
   walkthrough_complete: <WalkthroughCompleteLoader size={animationSize} />,
   next: <NextLoader size={animationSize} />,
};

function PersonalityReveal ({ onComplete }: { onComplete: () => void }) {
   const messages = [
      "Putting your answers together...",
      "Finding your study personality...",
      "Your Study DNA is ready!"
   ];

   const [index, setIndex] = useState(0);

   useEffect(() => {
      const interval = setInterval(() => {
         setIndex(prev => {
            return Math.min(prev + 1, messages.length - 1);
         });
      }, 700);

      return () => clearInterval(interval);
   }, []);

   useEffect(() => {
      const revealTimeout = setTimeout(() => {
         if (index == (messages.length-1)) onComplete();
      }, 700);

      return () => clearTimeout(revealTimeout);
   }, [index])

   return (
      <div
         className="box full dfb column align-center justify-center gap-20"
         style={{ minHeight: "70dvh" }}
      >
         <ExploringLoader size={220} />

         <AnimatePresence mode="wait">
            <motion.div
               key={index}
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -10 }}
               transition={{ duration: 0.2 }}
               className="text-l bold-700 text-center accent-color-gradient-dark-text"
            >
               {messages[index]}
            </motion.div>
         </AnimatePresence>
      </div>
   );
}

export default function OnboardingPage ({ user }: { user: Pick<User, "name" | "is_subscribed"> }) {
   const { refreshUser } = useUser();
   const router = useRouter();

   const [stepSection, setStepSection] = useState<"questions" | "quiz" | "personality" | "paywall">("questions");
   const [step, setStep] = useState(0);
   const [answers, setAnswers] = useState<Answers>({});
   const [questions, setQuestions] = useState<Question[]>(getOnboardingQuestions({ name: user.name }));
   const [aiQuiz, setAiQuiz] = useState<QuizQuestion[] | null>(null);
   const [revealPersonality, setRevealPersonality] = useState(false);
   const [hideSurprisePoints, setHideSurprisePoints] = useState(false);

   const currentStep = () => questions[step];
   const currentStepAnswer = () => answers[currentStep().id];

   const loadingTexts = [
      'Preparing Questions', 'Structuring Questions',
      'Sketching Diagrams', 'Setting Incorrect Answers',
      'Polishing Questions',
   ]
   const [loadingCounter, setLoadingCounter] = useState(10);
   const [loadingQuizText, setLoadingQuizText] = useState(loadingTexts[0]);

   useEffect(() => {
      if (stepSection == "quiz") {
         const interval = setInterval(() => {
            let index = loadingTexts.indexOf(loadingQuizText);
            let nextIndex = index < (loadingTexts.length-1) ? index+1 : 0;
            setLoadingQuizText(loadingTexts[nextIndex]);
            setLoadingCounter(prev => (prev < 95) ? prev+5 : 95);
         }, 1000);
         return () => clearInterval(interval);
      }
   }, [stepSection, loadingQuizText])

   async function handleCreateQuiz () {
      const subjectLevel = answers["subjectLevel"]! as string;
      const subject = answers["subject"]! as string;
      const subjectTopic = answers["topic"]! as string;

      const data = await generateUsingAi({
         prompt: quizMakerPrompt({ subjectLevel, subject, subjectTopic, numberOfQuestions: 2, style: "mix" }),
         responseFormat: ResponseFormats.QuizMaker
      })
      if (data.success == false || !data.data.quiz?.length) {
         toast.error("Couldn't make your quiz. Please try again.");
         setStepSection("questions");
         return;
      }
      setAiQuiz(data.data.quiz);
   }

   async function handleSaveOnboardingAnswers () {
      try {
         const saved = await saveUserOnboarding(answers);
         if (!saved) return false;

         // Only school students get a study plan made for them. Everyone else can make their own.
         if (answers["studentType"] === "school") {
            const fullBd = fullSubjectBreakDown(
               `${titleCase((answers["subjectLevel"] as string).replaceAll("_", " "))} ${titleCase((answers["subject"] as string).replaceAll("_", " "))}`
            )
            const subInfo = subjectCombinator(fullBd.subject, fullBd.subjectLevel);

            await createStudyPlan({ duringOnboarding: true, answers: {
               ...answers,
               targetGrade: answers["target_grade"],
               subjectFullName: subInfo.subjectFullName,
               isDefaultSubject: subInfo.isDefaultSubject,
            } });
         }
         await refreshUser();
         
         return saved;
      } catch (err) {
         console.error(err);
         return false;
      }
   }

   const handleUpdateOnboarding = () => handleSaveOnboardingAnswers();

   function nextStep () {
      setTimeout(() => {
         if (step == (questions.length-1)) {
            setStepSection((answers.studentType === "school" && answers.activity === "quiz") ? "quiz" : "personality");
         } else {
            setStep(prev => prev+1)
         }
      }, 300);
   }

   function previousStep () {
      setTimeout(() => setStep(prev => prev > 0 ? prev-1 : 0), 150);
   }

   function handleOptionSelected (value: string) {
      const { type, buttonLabel } = currentStep();
      const key = currentStep().id;

      if (type == "single") {
         setAnswers(prev => ({ ...prev, [`${key}`]: value }));
      } else if (type == "multiple") {
         setAnswers(prev => ({
            ...prev,
            [key]: (prev[key]?.includes(value))
               ? [ ...(prev[key]! as string[]).filter(v => v != value) ]
               : [ ...(prev[key]! ?? []), value ]
         }));
      }

      if (!buttonLabel) {
         nextStep();
      }
   }

   useEffect(() => {
      trackOnboardingStep(
         stepSection === "questions" ? questions[step].id as OnboardingStep
            : stepSection === "personality" ? "finished" : stepSection
      );
   }, [step, stepSection]);

   useEffect(() => {
      scrollAllToTop();

      if (stepSection == "quiz") {
         handleCreateQuiz();
      } else if (stepSection == "personality") {
         handleUpdateOnboarding();
      }

      if (answers["studentType"]) {
         if (answers["studentType"] == "school") {
            setQuestions(getOnboardingQuestions({
               name: user.name,
               notSchoolStudent: (answers["studentType"] !== "school"),
            }));
         }
      }
      
      if (answers["subject"]) {
         setQuestions(getOnboardingQuestions({
            name: user.name,
            notSchoolStudent: (answers["studentType"] !== "school"),
            subject: answers["subject"] as string
         }));
      }
      
      if (answers["subjectLevel"]) {
         setQuestions(getOnboardingQuestions({
            name: user.name,
            notSchoolStudent: (answers["studentType"] !== "school"),
            subject: answers["subject"] as string,
            subjectLevel: answers["subjectLevel"] as string
         }));
      }

      if (answers["activity"]) {
         setQuestions(getOnboardingQuestions({
            name: user.name,
            notSchoolStudent: (answers["studentType"] !== "school"),
            subject: answers["subject"] as string,
            subjectLevel: answers["subjectLevel"] as string,
            makeQuiz: (answers["activity"] == "quiz")
         }));
      }
   }, [step, stepSection])

   return (
      <AppWrapper noAccountBar noSidebar noNavbar>
         <AnimatePresence initial={false} mode="wait">
            <motion.div 
               key={stepSection}
               className="box full dfb column gap-05 align-center no-select"
               initial={{ opacity: 0, x: 100 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: -100 }}
               transition={{ duration: 0.4, ease: "easeInOut" }}
            >
               {(stepSection == "paywall") ? (<>
                  <div className="box full pd-1">
                     <OnboardingPaywall answers={answers} animations={animations} />
                  </div>
               </>) : (stepSection == "personality") ? (<>
                  {revealPersonality ? (
                     <StudyPersonality
                        answers={answers}
                        name={user.name}
                        animations={animations}
                        onContinue={() => {
                           if (user.is_subscribed) {
                              router.push("/home");
                           } else {
                              setStepSection("paywall")
                           }
                        }}
                     />
                  ) : (hideSurprisePoints) ? (
                     <PersonalityReveal onComplete={() => setRevealPersonality(true)} />
                  ) : (
                     <Surprise300Points onContinue={() => setHideSurprisePoints(true)} />
                  )}
               </>) : (stepSection == "quiz") ? (<>
                  <Spacing size={3} />
                  {aiQuiz ? (<>
                     <OnboardingQuizViewer 
                        subject={(answers["subject"] as string).split("_").join(" ")}
                        subjectLevel={(answers["subjectLevel"] as string).replaceAll("_"," ")}
                        subjectTopic={(answers["topic"] as string).split("_").join(" ")}
                        quiz={aiQuiz}
                        onCompleteQuiz={(score) => {
                           setAnswers(prev => ({ ...prev, 'quiz_score': String(score) }))
                           setStepSection("personality");
                        }}
                     />
                  </>) : (<>
                     <div className="text-xl bold-700 full text-center accent-color-gradient-dark-text mw-600">
                        Creating Your Quiz Questions
                     </div>
                     <div className="box full mb-1 dfb align-center justify-center">
                        <QuizStudyLoader size={animationSize+100} />
                     </div>

                     <AnimatePresence initial={false} mode="wait">
                        <motion.div 
                           key={loadingQuizText}
                           initial={{ opacity: 0, y: -10 }}
                           animate={{ opacity: 1, y: 0 }}
                           exit={{ opacity: 0, y: 10 }}
                           transition={{ duration: 0.2, ease: "easeInOut" }}
                           className="text-sm bold-500 full text-center mw-600 pd-2"
                        >
                           {loadingQuizText}...
                        </motion.div>
                     </AnimatePresence>

                     <div className="box full pd-1 mw-500">
                        <ProgressBar percentage={loadingCounter} />
                     </div>
                  </>)}
               </>) : (<>
                  <div className="box full dfb align-center" style={{ justifyContent: "space-between" }}>
                     <button className="xxs pd-15 pdx-15 accent-color-50 radius-30" onClick={previousStep}>
                        <ChevronLeft size={20} /> <span className="hide-on-mobile">Back</span>
                     </button>
                     <FormProgressRing
                        step={step + 1}
                        totalSteps={questions.length}
                        size={32}
                     />
                  </div>

                  <AnimatePresence initial={false} mode="wait">
                     <motion.div
                        key={step}
                        initial={{ opacity: 0, x: 100 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -100 }}
                        transition={{ duration: 0.4, ease: "easeInOut" }}
                     >
                        <div className="box fit dfb column align-center gap-10">
                           <div className="box full dfb justify-center">
                              <motion.div
                                 key={step}
                                 animate={{
                                    scale: [0, 2.2, 1],
                                    y: [0, -15, 0],
                                 }}
                                 transition={{
                                    scale: { duration: 0.5, times: [0, 1] },
                                    y: { duration: 1, repeat: Infinity, ease: "easeInOut" },
                                 }}
                              >
                                 {animations[`${currentStep().animation}`]}
                              </motion.div>
                           </div>
                           
                           <div className="text-xl bold-700 full text-center accent-color-gradient-dark-text mw-600">{currentStep().question}</div>
                           <div className="text-s full text-center mw-600">{currentStep().description}</div>

                           {(currentStep().options.length > 0) && (
                              <div className="onboarding-options">
                                 {currentStep().options.map((option, index) => {
                                    const optionSelected = currentStep().type == "single"
                                       ? (option.value == currentStepAnswer())
                                       : currentStepAnswer()?.includes(`${option.value}`)
                                    return (
                                       <div 
                                          key={index} onClick={() => handleOptionSelected(`${option.value}`)}
                                          className={`onboarding-option-btn ${optionSelected ? 'selected' : ''}`}
                                       >
                                          <span className={`${optionSelected ? 'text-m fit accent-color-gradient-dark-text' : 'text-s'} line-height-10`}>
                                             {typeof option.label == "string" ? titleCase(option.label) : option.label}
                                          </span>
                                       </div>
                                    )
                                 })}
                              </div>
                           )}

                           {currentStep().buttonLabel && (
                              <div className="box full pd-1 mt-1 dfb justify-center">
                                 <button className="s full mw-500 radius-30 pd-15 accent-hover" onClick={() => {
                                    // Without a study day there's nothing to plan around.
                                    if (currentStep().type === "multiple" && !currentStepAnswer()?.length) {
                                       toast.error("Please pick at least one day");
                                       return;
                                    }
                                    nextStep();
                                 }}>
                                    {currentStep().buttonLabel}
                                 </button>
                              </div>
                           )}
                        </div>
                     </motion.div>
                  </AnimatePresence>
               </>)}

               <Spacing size={5} />
            </motion.div>
         </AnimatePresence>
      </AppWrapper>
   );
}
