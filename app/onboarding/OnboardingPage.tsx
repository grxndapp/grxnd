"use client";
import "@/styles/app.css"
import "@/styles/auth.css"
import "@/styles/onboarding.css"
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getOnboardingQuestions } from "@/components/Onboarding/onboardingQuestions";
import { ArrowRight, BookOpen, ChevronLeft, GraduationCap } from "lucide-react";
import {
   AfterHintLoader, ApplicationLoader, AssessmentLoader, ChallengeLoader, ExploringLoader,
   FeedbackLoader, NextLoader, ProcrastinationLoader, RecallLoader, StartingLoader, StudentLoader,
   SubjectLoader, TimerLoader, TopicLoader, TryAgainLoader, WalkthroughCompleteLoader, WeekLoader, WelcomeLoader
} from "@/components/Onboarding/GrxndOnboardingLoaders";
import { AnimatePresence, motion } from "framer-motion";
import { saveUserOnboarding } from "../actions/onboarding";
import { titleCase } from "@/lib/str";
import { isPastSchool, tidyAnswer } from "@/lib/studentType";
import { toast } from "sonner";
import { StudyPersonality } from "./StudyPersonality";
import { getStudyPersonality } from "./studyPersonalityConfig";
import { generateUsingAi } from "../actions/ai";
import { quizMakerPrompt } from "@/prompts/quizMaker";
import { ResponseFormats } from "@/prompts/responseFormats";
import { trackOnboardingStep } from "@/lib/activity";
import type { OnboardingStep } from "@/lib/onboardingSteps";
import { helloOf, laterScenes, lookOf, personalityScene, replyTo, sceneOf, type Scene } from "@/lib/onboardingScenes";
import ProgressBar from "@/components/ProgressBar/ProgressBar";
import Countdown from "@/components/Onboarding/Countdown";
import OnboardingQuizViewer from "./OnboardingQuizViewer";
import OnboardingOptions from "./OnboardingOptions";
import Surprise300Points from "./Surprise300Points";
import { Confetti } from "./OnboardingPointsCelebration";
import OnboardingPaywall from "@/components/Onboarding/OnboardingPaywall";
import { useUser } from "@/hooks/useUser";
import { createStudyPlan } from "../actions/study-plan";
import { subjectCombinator } from "../subject/[level]/[subjectName]/clientHelper";
import { fullSubjectBreakDown } from "@/utils/subjects";
import { AuthButton, AuthField } from "../sign-in/AuthControls";
import { slide } from "./slide";
import { useSceneLayout } from "../sign-in/useSceneLayout";
import WelcomeScene from "../sign-in/WelcomeScene";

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
   placeholder?: string;
   buttonLabel?: string | React.ReactNode;
   type?: string;
   optional?: boolean;
   hideFor?: string[];
   options: Option[];
};

type Question = Field & { screen: string; followUp?: Field };
type Answers = Record<string, string | string[] | undefined>;

// Still used by the paywall that free users get instead of Home (NonSubHomePage).
const animationSize = 200;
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

type Section = "questions" | "quiz" | "surprise" | "points" | "reveal" | "personality" | "paywall";

/** Long enough to see the answer light up and the book hop. */
const pickPause = 460;

const loadingTexts = [
   'Preparing Questions', 'Structuring Questions',
   'Sketching Diagrams', 'Setting Incorrect Answers',
   'Polishing Questions',
];
const revealMessages = [
   "Putting your answers together...",
   "Finding your study personality...",
   "Your Study DNA is ready!"
];

/**
 * The questions, in the same scene as the sign-in page: Grxnd's book stays the whole way through and
 * reacts, and only the white sheet changes. What the book does is in lib/onboardingScenes.ts.
 */
export default function OnboardingPage ({ user }: { user: Pick<User, "name" | "is_subscribed"> }) {
   const { refreshUser } = useUser();
   const router = useRouter();

   const [section, setSection] = useState<Section>("questions");
   const [step, setStep] = useState(0);
   const [answers, setAnswers] = useState<Answers>({});
   // Built from the answers, so going back and changing one always gives the right questions.
   const questions = useMemo<Question[]>(() => getOnboardingQuestions({
      name: user.name,
      studentType: answers["studentType"] as string | undefined,
      subject: answers["subject"] as string | undefined,
      subjectLevel: answers["subjectLevel"] as string | undefined,
      makeQuiz: (answers["activity"] == "quiz"),
   }), [user.name, answers["studentType"], answers["subject"], answers["subjectLevel"], answers["activity"]]);
   const current = questions[Math.min(step, questions.length - 1)];
   const currentAnswer = answers[current.id];

   const [aiQuiz, setAiQuiz] = useState<QuizQuestion[] | null>(null);
   const [landed, setLanded] = useState(false);
   const [loadingIndex, setLoadingIndex] = useState(0);
   const [loadingCounter, setLoadingCounter] = useState(10);
   const [leaving, setLeaving] = useState(false);

   // What the book does and says. The quiz sets its own scene; everything else follows the step.
   const [says, setSays] = useState("Nice to meet you!");
   const [hops, setHops] = useState(0);
   const [cheering, setCheering] = useState(false);
   const [quizScene, setQuizScene] = useState<Scene>(laterScenes.quiz);
   const stage: Scene = section === "questions" ? sceneOf(current.id, answers)
      : section === "quiz" ? (aiQuiz ? quizScene : laterScenes.making)
      : section === "personality" ? personalityScene(getStudyPersonality(answers, user.name).animation)
      : laterScenes[section];
   const scene: Scene = cheering ? { ...stage, mood: "cheer" } : stage;
   const hop = () => setHops(prev => prev + 1);

   // The Study DNA page is long and all about them, so the book gets more room there.
   const sceneRef = useSceneLayout({ header: section === "questions" ? 62 : 14, least: section === "personality" ? 170 : 104, small: true });
   const sheetRef = useRef<HTMLDivElement>(null);
   // Every change of `page` slides the old words out and the new ones in.
   const [{ page, direction }, setPage] = useState({ page: 0, direction: 1 });

   function swap (change: () => void, back = false) {
      change();
      setPage(prev => ({ page: prev.page + 1, direction: back ? -1 : 1 }));
      sheetRef.current?.scrollTo({ top: 0 });
   }

   function goTo (next: Section, words: string) {
      setSays(words);
      swap(() => { setCheering(false); setSection(next); });
   }

   // Quiz loading text and progress.
   useEffect(() => {
      if (section !== "quiz" || aiQuiz) return;
      const interval = setInterval(() => {
         setLoadingIndex(prev => (prev + 1) % loadingTexts.length);
         setLoadingCounter(prev => (prev < 95) ? prev + 5 : 95);
      }, 1000);
      return () => clearInterval(interval);
   }, [section, aiQuiz]);

   // "Putting your answers together..."
   useEffect(() => {
      if (section !== "reveal") return;
      const interval = setInterval(() => setLoadingIndex(prev => Math.min(prev + 1, revealMessages.length - 1)), 700);
      const done = setTimeout(() => { hop(); goTo("personality", "Ta-da!"); }, 700 * revealMessages.length + 700);
      return () => { clearInterval(interval); clearTimeout(done); };
   }, [section]);

   async function startQuiz (final: Answers) {
      setLoadingIndex(0);
      setLoadingCounter(10);
      goTo("quiz", "One second!");
      const data = await generateUsingAi({
         prompt: quizMakerPrompt({
            // The topic list goes by "National 5", not "national_5".
            subjectLevel: titleCase((final["subjectLevel"] as string).replaceAll("_", " ")), subject: final["subject"] as string,
            subjectTopic: final["topic"] as string, numberOfQuestions: 2, style: "mix"
         }),
         responseFormat: ResponseFormats.QuizMaker
      }).catch(() => null);
      if (!data || data.success == false || !data.data.quiz?.length) {
         toast.error("Couldn't make your quiz. Please try again.");
         goTo("questions", "Let's try again!");
         return;
      }
      setSays("Ready?");
      swap(() => setAiQuiz(data.data.quiz));
   }

   async function saveAnswers (final: Answers) {
      try {
         const saved = await saveUserOnboarding(final);
         if (!saved) return false;

         // Only school students get a study plan made for them. Everyone else can make their own.
         if (final["studentType"] === "school") {
            const fullBd = fullSubjectBreakDown(
               `${titleCase((final["subjectLevel"] as string).replaceAll("_", " "))} ${titleCase((final["subject"] as string).replaceAll("_", " "))}`
            )
            const subInfo = subjectCombinator(fullBd.subject, fullBd.subjectLevel);

            await createStudyPlan({ duringOnboarding: true, answers: {
               ...final,
               targetGrade: final["target_grade"],
               subjectFullName: subInfo.subjectFullName,
               isDefaultSubject: subInfo.isDefaultSubject,
            } });
         }
         await refreshUser();
         return true;
      } catch (err) {
         console.error(err);
         return false;
      }
   }

   const saving = useRef<Promise<boolean> | null>(null);

   /** All questions answered: +300 points first, then the study personality. */
   function complete (final: Answers) {
      saving.current = saveAnswers(final);
      goTo("surprise", "Close your eyes!");
   }

   async function finish () {
      if (leaving) return;
      if (!user.is_subscribed) return goTo("paywall", "One more thing!");
      setLeaving(true);
      // Home sends them back to the first question if nothing was saved, so make sure it was.
      const saved = await saving.current || await saveAnswers(answers);
      if (saved) return router.push("/home");
      setLeaving(false);
      toast.error("Couldn't save your answers. Check your connection and try again.");
   }

   // A quick second tap mustn't skip the next question, so nothing can be pressed until it's there.
   const moving = useRef(false);

   function nextStep (latest: Answers = answers) {
      if (moving.current) return;
      moving.current = true;
      hop();
      setCheering(true);
      setSays(replyTo(current.id, latest[current.id]));
      setTimeout(() => {
         if (step >= questions.length - 1) {
            if (latest.studentType === "school" && latest.activity === "quiz") startQuiz(latest);
            else complete(latest);
         } else {
            swap(() => { setCheering(false); setStep(step + 1); });
         }
         setTimeout(() => { moving.current = false; }, 320);
      }, pickPause);
   }

   function previousStep () {
      if (moving.current || step === 0) return;
      moving.current = true;
      setTimeout(() => { moving.current = false; }, 320);
      setSays(helloOf(questions[step - 1].id));
      swap(() => setStep(step - 1), true);
   }

   // Something's missing: the answers shake and the book says what to do.
   const answersRef = useRef<HTMLDivElement>(null);
   function nudge (words: string) {
      answersRef.current?.animate([0, -9, 8, -6, 4, 0].map(x => ({ transform: `translateX(${x}px)` })), 320);
      setSays(words);
   }

   /** The Next button, for the questions that don't move on by themselves. */
   function handleNext () {
      if (current.type === "text") {
         const answer = tidyAnswer(currentAnswer);
         if (!answer) return nudge("Type an answer!");
         const updated = { ...answers, [current.id]: answer };
         setAnswers(updated);
         return nextStep(updated);
      }
      // Without a study day there's nothing to plan around.
      if (current.type === "multiple" && !currentAnswer?.length) return nudge("Pick a day first!");
      nextStep();
   }

   function handleOptionSelected (value: string) {
      if (moving.current) return;
      const key = current.id;
      let updated: Answers;

      if (current.type == "single") {
         // School and past school have different questions, so changing this starts the answers again.
         const restart = key == "studentType" && answers[key] !== value;
         updated = { ...(restart ? { welcome: answers["welcome"] } : answers), [key]: value };
         // Past high school the grade says what they want, so they aren't asked for a goal too.
         if (key == "target_grade" && isPastSchool(answers["studentType"] as string)) {
            updated["goal"] = value == "d" ? "pass" : value == "none" ? "confidence" : "target_grade";
         }
      } else {
         const picked = (answers[key] as string[] | undefined) ?? [];
         updated = { ...answers, [key]: picked.includes(value) ? picked.filter(v => v != value) : [...picked, value] };
      }

      setAnswers(updated);
      if (!current.buttonLabel) return nextStep(updated);
      setSays(replyTo(key, updated[key]));
   }

   // Which step they got to, for /admin/stats.
   const reached = section === "questions" ? current.id : section === "quiz" || section === "paywall" ? section : "finished";
   useEffect(() => { trackOnboardingStep(reached as OnboardingStep); }, [reached]);

   // Typing can start straight away on a computer. On a phone the keyboard would cover the book.
   useEffect(() => {
      if (current.type !== "text" || !window.matchMedia("(hover: hover)").matches) return;
      const timer = setTimeout(() => sheetRef.current?.querySelector("input")?.focus({ preventScroll: true }), 380);
      return () => clearTimeout(timer);
   }, [page, current.type]);

   let content: React.ReactNode;

   if (section == "paywall") {
      content = <OnboardingPaywall answers={answers} animations={animations} onSheet />;
   } else if (section == "personality") {
      content = <StudyPersonality answers={answers} name={user.name} busy={leaving} onContinue={finish} />;
   } else if (section == "reveal") {
      content = (<>
         <Heading title={revealMessages[loadingIndex]} />
         <ProgressBar percentage={((loadingIndex + 1) / revealMessages.length) * 100} />
      </>);
   } else if (section == "surprise") {
      content = (<>
         <Heading title="Wait, I have a surprise for you!" />
         <div className="ob-countdown"><Countdown onComplete={() => { hop(); goTo("points", "Surprise!"); }} /></div>
      </>);
   } else if (section == "points") {
      content = <Surprise300Points onLanded={() => { setLanded(true); hop(); }} onContinue={() => { setLoadingIndex(0); goTo("reveal", "Let me think..."); }} />;
   } else if (section == "quiz") {
      content = aiQuiz ? (
         <OnboardingQuizViewer
            subject={(answers["subject"] as string).split("_").join(" ")}
            subjectLevel={(answers["subjectLevel"] as string).replaceAll("_"," ")}
            subjectTopic={(answers["topic"] as string).split("_").join(" ")}
            quiz={aiQuiz}
            onPage={() => sheetRef.current?.scrollTo({ top: 0 })}
            onReact={(next, words, good) => { setQuizScene(next); setSays(words); if (good) hop(); }}
            onCompleteQuiz={(score) => {
               const final = { ...answers, 'quiz_score': String(score) };
               setAnswers(final);
               complete(final);
            }}
         />
      ) : (<>
         <Heading title="Creating Your Quiz Questions" sub={`${loadingTexts[loadingIndex]}...`} />
         <ProgressBar percentage={loadingCounter} />
      </>);
   } else {
      const { options, buttonLabel } = current;
      // The first and last questions can have one answer, which is really a button.
      const only = options.length === 1 ? options[0] : null;
      content = (<>
         <Heading title={current.question} sub={current.description ?? lookOf(current.id).sub} />
         <div ref={answersRef}>
            {current.type == "text" ? (
               <AuthField
                  label={current.placeholder ?? ""} aria-label={current.question} type="text" maxLength={50} autoComplete="off" enterKeyHint="next"
                  icon={current.id == "course" ? <GraduationCap size={20} /> : <BookOpen size={20} />}
                  value={(currentAnswer as string | undefined) ?? ""}
                  onChange={e => { const { value } = e.target; setAnswers(prev => ({ ...prev, [current.id]: value })); }}
                  onKeyDown={e => { if (e.key === "Enter" && !e.repeat) handleNext(); }}
               />
            ) : only ? (
               <AuthButton onClick={() => handleOptionSelected(`${only.value}`)}>{typeof only.label == "string" ? <>{only.label} <ArrowRight size={20} /></> : only.label}</AuthButton>
            ) : (
               <OnboardingOptions
                  id={current.id}
                  options={options.map(({ value, label, description }) => ({ value: `${value}`, label: current.id == "topic" ? titleCase(`${label}`) : `${label}`, description }))}
                  isPicked={value => Array.isArray(currentAnswer) ? currentAnswer.includes(value) : value === currentAnswer}
                  onPick={handleOptionSelected}
               />
            )}
         </div>
         {buttonLabel && <AuthButton onClick={handleNext}>{buttonLabel}</AuthButton>}
      </>);
   }

   return (
      <main className="auth onboarding" ref={sceneRef}>
         <WelcomeScene says={says} scene={scene} hops={hops}>
            {section == "points" && landed && <div className="ob-confetti"><Confetti /></div>}
         </WelcomeScene>

         <div className="auth-sheet" ref={sheetRef}>
            <div className="auth-words">
               <AnimatePresence mode="wait" initial={false} custom={direction}>
                  <motion.div key={page} className="auth-step" custom={direction} variants={slide} initial="enter" animate="show" exit="leave">
                     {content}
                  </motion.div>
               </AnimatePresence>
            </div>
         </div>

         {section == "questions" && (
            <div className="ob-top">
               {step > 0 && <button type="button" className="auth-back" aria-label="Back" onClick={previousStep}><ChevronLeft size={22} /></button>}
               <div className="ob-bar" role="progressbar" aria-label="Questions answered" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={step + 1}>
                  <i style={{ transform: `scaleX(${(step + 1) / questions.length})` }} />
               </div>
            </div>
         )}
      </main>
   );
}

function Heading ({ title, sub }: { title: string, sub?: string }) {
   return (
      <div className="auth-heading">
         <h1>{title}</h1>
         {sub && <p>{sub}</p>}
      </div>
   )
}
