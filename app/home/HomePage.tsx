'use client'
import { ChevronRight, Plus, Upload, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { HomePageCardStyles, MakeStudyPlanCtaCardStyles } from "@/styles-extra/styles";
import { subjectCombinator } from "../subject/[level]/[subjectName]/clientHelper";
import { NotesIllustration, QuizIllustration } from "@/components/StudyMethodIcons/StudyMethodIcons";
import { fullSubjectBreakDown } from "@/utils/subjects";
import { formatMilliseconds, getToday, timeAgo } from "@/utils/date";
import { StudyPlannerLoader, WavingCharacterLoader } from "@/components/SubjectLoaders/SubjectLoaders";
import { StudyPlan, StudySession } from "@/types/global2";
import { useUser } from "@/hooks/useUser";
import { useEffect, useState } from "react";
import { formatStudyDays, isExamToday } from "@/utils/studyPlan";
import { sessionProgress } from "@/utils/studyEngine";
import { TryAgainLoader } from "@/components/Onboarding/GrxndOnboardingLoaders";
import AppWrapper from "@/components/AppWrapper/AppWrapper";
import Card from "@/components/Card/Card";
import Spacing from "@/components/Spacing/Spacing";
import StudyPlanCard from "@/components/StudyPlanCard/StudyPlanCard";
import { HomeStreak, type StudyStreak } from "@/components/Streak/Streak";
import LoadingPage from "./loading";
import { ViewGiveawayCard } from "../giveaway/GiveawayPage";
import { useSession } from "next-auth/react";
import Link from "next/link";
import NewUserNoActivityCta from "./NewUserNoActivityCta";

type HomePageProps = {
   lastQuizDone: Pick<QuizT, "subject" | "subjectLevel" | "topic" | "scorePercentage" | "createdAt"> | null;
   lastNoteTaken: Note | null;
   userStudyPlans: StudyPlan[];
   planSessions: Record<string, { session: StudySession | null }>;
   mode: "empty" | "planned" | "activity";
   streak: StudyStreak;
}

const greetings: Record<string, number[]> = {
   "Really early up,": [0,7],
   "Good morning,": [7,12],
   "Good afternoon,": [12,19],
   "Welcome night owl,": [19],
}

export default function HomePage ({ mode, lastQuizDone, lastNoteTaken, userStudyPlans, planSessions, streak }: HomePageProps) {
   const router = useRouter();
   const { user, userPersonality } = useUser();
   const { data: session } = useSession();
   const [ready, setReady] = useState(false);

   const greeting = Object.keys(greetings).find((greeting: any) => {
      const greetingMinMax = greetings[greeting];
      const min = greetingMinMax[0];
      const max = greetingMinMax.length > 1 ? greetingMinMax[1] : Infinity;
      const timeHoursNow = new Date().getHours();
      return (timeHoursNow >= min && timeHoursNow < max)
   }) ?? "Hello,"

   // The greeting and dates use the student's own clock, which the server doesn't have.
   useEffect(() => { setReady(true) }, [])

   if (!ready) return <LoadingPage />

   function sortPlansByDaysTillExam () {
      const format = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" });
		const today = format.format(new Date());
      const daysLeft = (somePlan: StudyPlan) => somePlan.examDate ? (Date.parse(somePlan.examDate) - Date.parse(today)) / 86400000 : Infinity;
      return [...userStudyPlans].sort((a, b) => (
         daysLeft(a) - daysLeft(b)
      ))
   }

   const examPlansToday = sortPlansByDaysTillExam().filter(
      plan => isExamToday(plan.examDate, getToday())
   );

   // StudyPlanCard only shows plans with tasks left today. List the rest, so every plan can be opened.
   const otherPlans = sortPlansByDaysTillExam().filter(plan => {
      const session = planSessions[plan.planId]?.session;
      return !session || session.status === "completed" || !sessionProgress(session.tasks).open.length;
   });

   return (
      <AppWrapper>
         <div className="box full h-full mw-1200 pd-2">
            <div className="box full no-select">
               <div className="text-xs bold-500 full line-height-11">{greeting}</div>
               <div className="text-xxxl bold-800 full accent-color-gradient-dark-text line-height-11">{user?.name ?? session?.user?.name}</div>
               <div className="box full dfb align-center mt-05" style={{ gap: "12px" }}>
                  <div className="text-xs fit">{formatMilliseconds(Date.now(), true, true)}</div>
                  <HomeStreak streak={streak} />
               </div>
            </div>

            <Spacing />

            <div className="box full mb-2">
               <ViewGiveawayCard />
            </div>

            {(examPlansToday.length > 0 && (new Date(Date.now()).getHours() < 17)) && (
               <div className="box full mb-2">
                  <GoodluckExamMessage plans={examPlansToday} />
               </div>
            )}

            {(mode == "planned") ? (<>
               <div className="box full dfb wrap gap-20">
                  {sortPlansByDaysTillExam().map((plan, index) => (
                     <StudyPlanCard 
                        key={index}
                        plan={plan}
                        session={planSessions[plan.planId]?.session ?? null}
                     />
                  ))}
               </div>
               {/* Not one of their study days, and nothing made yet: give them a first thing to do. */}
               {(otherPlans.length === userStudyPlans.length && !lastQuizDone && !lastNoteTaken) && <NewUserNoActivityCta />}
               {otherPlans.length > 0 && <OtherStudyPlans plans={otherPlans} all={otherPlans.length === userStudyPlans.length} />}
               <div className="box full pd-2">
                  <CreateStudyPlanCard />
               </div>

               <div className="box full pd-1">
                  <button className='xxs pd-12 pdx-12 radius-20 accent-hover' onClick={() => router.push("/hold-2-unlock")}>
                     Ayy, you're in 👋
                  </button>
               </div>
            </>) : (mode == "activity") ? (
               <div className="box full dfb column gap-20">
                  <CreateStudyPlanCard />

                  {(lastQuizDone !== null && lastNoteTaken !== null) ? (<>
                     <div className="box full dfb column gap-10">
                        {lastQuizDone.createdAt > lastNoteTaken.createdAt ? (<>
                           <QuizSuggestionCard lastQuizDone={lastQuizDone} />
                        </>) : (
                           <NoteSuggestionCard lastNoteTaken={lastNoteTaken} />
                        )}
                     </div>
                  </>) : (lastQuizDone !== null) ? (<>
                     <div className="box full dfb column gap-10">
                        <QuizSuggestionCard lastQuizDone={lastQuizDone} />
                     </div>
                  </>) : (lastNoteTaken !== null) ? (<>
                     <div className="box full dfb column gap-10">
                        <NoteSuggestionCard lastNoteTaken={lastNoteTaken} />
                     </div>
                  </>) : (<>
                     <NewUserNoActivityCta />
                  </>)}
                  
                  <Spacing size={4} />

                  <div className="box full pd-1">
                     <button className='xxs pd-12 pdx-12 radius-20 accent-hover' onClick={() => router.push("/hold-2-unlock")}>
                        Ayy, you're in 👋
                     </button>
                  </div>
               </div>
            ) : (<>
               <NewUserNoActivityCta />
            </>)}

            <Spacing size={4} />

         </div>
      </AppWrapper>
   )
}

function GoodluckExamMessage ({ plans }: { plans: StudyPlan[] }) {
   const examSubjectsToday = Array.from(new Set(
      plans.map(plan => plan.subjectInformation)
   )) as string[]

   const subjectList = new Intl.ListFormat("en-GB", {
      style: "long",
      type: "conjunction",
   });

   const examLabel = examSubjectsToday.length > 1 ? "exams" : `${examSubjectsToday} exam`

   return (
      <Card styles={MakeStudyPlanCtaCardStyles}>
         <div className="box full dfb column gap-5">
            <div className="box full dfb align-center justify-start">
               <TryAgainLoader size={120} />
            </div>
            <div className="box full dfb column mb-1">
               <div className="text-ml bold-700 full accent-color-gradient-dark-text">
                  All the best on your {examLabel} today!
               </div>
               {examSubjectsToday.length > 1 && (<div className="text-xs full">
                  You have {subjectList.format(examSubjectsToday!)} exams today!
               </div>)}
            </div>
         </div>
      </Card>
   )
}

const examDay = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function OtherStudyPlans ({ plans, all }: { plans: StudyPlan[], all: boolean }) {
   return (
      <div className="box full pd-1">
         <div className="text-s bold-600 full pd-05">{all ? "Your Study Plans" : "Your Other Study Plans"}</div>
         <div className="box full dfb column gap-10">
            {plans.map(plan => (
               <Link key={plan.planId} href={`/study-plans/${encodeURIComponent(plan.planId)}`} className="box full">
                  <Card styles={{ ...HomePageCardStyles, cursor: "pointer", padding: "15px 20px", borderRadius: "20px" }}>
                     <div className="box full dfb align-center gap-10">
                        <div className="box full">
                           <div className="text-s bold-600 full">{plan.subjectInformation}</div>
                           <div className="text-xxs full grey-5">
                              {formatStudyDays(plan.days)}
                              {" · "}{plan.examDate ? `Exam ${examDay.format(new Date(plan.examDate))}` : "No exam date"}
                           </div>
                        </div>
                        <ChevronRight size={18} />
                     </div>
                  </Card>
               </Link>
            ))}
         </div>
      </div>
   )
}

function CreateStudyPlanCard () {
   const router = useRouter();
   return (
      <Card styles={MakeStudyPlanCtaCardStyles}>
         <div className="box full dfb align-center gap-10 pd-05">
            <div className="box full dfb column">
               <div className="text-ml bold-700 full accent-color-gradient-dark-text">Revise Easier</div>
               <div className="text-xs full">
                  Create a study plan and know what to study each day
               </div>
            </div>
            <div className="box fit">
               <StudyPlannerLoader size={60} />
            </div>
         </div>
         <div className="box full mt-05 pd-05">
            <button className="xxs pd-15 full accent-hover radius-20" onClick={() => router.push("/study-plans/create")}>
               Create Plan <Plus size={18} />
            </button>
         </div>
      </Card>
   )
}

function QuizSuggestionCard ({ lastQuizDone }: { lastQuizDone: NonNullable<HomePageProps["lastQuizDone"]> }) {
   const router = useRouter();

   function getSubjectInformation (subjectLevel: string, subject: string) {
      return subjectCombinator(subject, subjectLevel);
   }

   return (
      <Card styles={HomePageCardStyles}>
         <div className="box full pd-1">
            <QuizIllustration size={50} />
         </div>

         {(lastQuizDone.scorePercentage >= 70) ? (<>

            <div className="text-m bold-600 full">
               Study More <br />
               <span style={{ color: getSubjectInformation(lastQuizDone.subjectLevel, lastQuizDone.subject).subjectColor }}>
                  {getSubjectInformation(lastQuizDone.subjectLevel, lastQuizDone.subject).subjectFullName}
               </span>
            </div>
            <div className="text-xs full pd-1">
               <b style={{ color: getSubjectInformation(lastQuizDone.subjectLevel, lastQuizDone.subject).subjectColor }}>{lastQuizDone.scorePercentage}%</b> on
               {" "}<b>{lastQuizDone.topic}</b> {" "}
               last time.</div>
            <div className="text-xs mb-2">Since you did well, practice another one of your notes!</div>
            <button 
               className="xxs pd-15 full accent-hover radius-20"
               onClick={() => {
                  router.push(`${getSubjectInformation(lastQuizDone.subjectLevel, lastQuizDone.subject).subjectPageUrl}/notes`)
               }}
            >
               <Zap size={16} /> Let's Go!
            </button>

         </>) : (<>
            <div className="text-m bold-600 full">
               Practice{" "}
               <span style={{ color: getSubjectInformation(lastQuizDone.subjectLevel, lastQuizDone.subject).subjectColor }}>
                  {getSubjectInformation(lastQuizDone.subjectLevel, lastQuizDone.subject).subjectFullName}
               </span>
               {" "}Again
            </div>
            <div className="text-xs full pd-1">
               <b style={{ color: getSubjectInformation(lastQuizDone.subjectLevel, lastQuizDone.subject).subjectColor }}>{lastQuizDone.scorePercentage}%</b> on
               {" "}<b>{lastQuizDone.topic}</b> {" "}
               last time.
            </div>
            <div className="text-xs mb-2">Redo the quiz and get a better grade!</div>
            <button 
               className="xxs pd-15 full accent-hover radius-20"
               onClick={() => {
                  router.push(`${getSubjectInformation(lastQuizDone.subjectLevel, lastQuizDone.subject).subjectPageUrl}/start-quiz`)
               }}
            >
               <Zap size={16} /> Practice Now!
            </button>

         </>)}
      </Card>
   )
}

function NoteSuggestionCard ({ lastNoteTaken }: { lastNoteTaken: Note }) {
   const router = useRouter();

   function getSubjectInformation (subjectLevel: string, subject: string) {
      return subjectCombinator(subject, subjectLevel);
   }

   return (
      <Card styles={HomePageCardStyles}>
         <div className="box full pd-1">
            <NotesIllustration size={50} />
         </div>
         <div className="text-sm bold-600 full">
            Continue Studying <br />
            <span 
               style={{
                  color: getSubjectInformation(
                     fullSubjectBreakDown(lastNoteTaken.folderCodeName).subjectLevel,
                     fullSubjectBreakDown(lastNoteTaken.folderCodeName).subject,
                  ).subjectColor
               }}
            >
               {getSubjectInformation(
                  fullSubjectBreakDown(lastNoteTaken.folderCodeName).subjectLevel,
                  fullSubjectBreakDown(lastNoteTaken.folderCodeName).subject,
               ).subjectFullName}
            </span>
         </div>

         <div className="text-xs pd-05">
            {timeAgo(new Date(lastNoteTaken.createdAt).getTime())} you were studying <b>{JSON.parse(lastNoteTaken.noteJson).title}</b>
         </div>
         <div className="text-xs mb-2">Test what you've learned!</div>
         <button 
            className="xxs pd-15 full accent-hover radius-20"
            onClick={() => {
               router.push(`${getSubjectInformation(
                  fullSubjectBreakDown(lastNoteTaken.folderCodeName).subjectLevel,
                  fullSubjectBreakDown(lastNoteTaken.folderCodeName).subject,
               ).subjectPageUrl}/start-quiz?noteId=${lastNoteTaken.noteid}`)
            }}
         >
            <Zap size={16} /> Practice Now!
         </button>
      </Card>
   )
}
