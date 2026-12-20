'use client'
import { generateUsingAi } from "@/app/actions/ai";
import { useSplashScreen } from "@/components/SplashScreen/SplashScreenContext";
import { titleCase } from "@/lib/str";
import { buildNoteQuizPrompt } from "@/prompts/quizMaker";
import { ResponseFormats } from "@/prompts/responseFormats";
import { anySubjectDefIcon, fullSubjectBreakDown } from "@/utils/subjects";
import { BookCheck, RotateCcw, Settings } from "lucide-react"
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { QuizStyle } from "@/prompts/promptExtras";
import { quizStyleIntensityOptions } from "@/utils/intensityOptions";
import { subjectCombinator } from "../clientHelper";
import { StudyActivity, useStudyActivity } from "@/components/StudyActivity/StudyActivityContext";
import { usePathname, useSearchParams } from "next/navigation";
import { trackPlanActivity } from "@/app/actions/record-study-plan";
import AppWrapper from "@/components/AppWrapper/AppWrapper"
import Spacing from "@/components/Spacing/Spacing";
import AwaitButton from "@/components/AwaitButton/AwaitButton";
import QuizViewer from "@/app/quiz-maker/QuizViewer";
import BackpackBreadcrumb from "@/components/BackpackBreadcrumb/BackpackBreadcrumb";
import ModalSelect, { ModalCustomSelect } from "@/components/ModalSelect/ModalSelect";
import { getToday } from "@/utils/date";
import ToolHeading from "@/components/ToolHeading/ToolHeading";
import { HomePageCardStyles } from "@/styles-extra/styles";
import { QuizIllustration } from "@/components/StudyMethodIcons/StudyMethodIcons";
import Card from "@/components/Card/Card";

type SubjectStartQuizProps = {
   notes: Note[];
   noteSelected: Note;
   subject: string;
   subjectLevel: string;
}

export function matchedStudyActivity (
   activity: StudyActivity | null, pathname: string,
   urlNoteId: string | null, loadedNoteId: string | null | undefined
): StudyActivity | null {
   if (!activity?.subjectInformation || !urlNoteId) return null;
   if (activity.noteid !== urlNoteId || loadedNoteId !== urlNoteId) return null;

   const { subject, subjectLevel } = fullSubjectBreakDown(activity.subjectInformation);
   const { subjectPageUrl } = subjectCombinator(subject, subjectLevel);
   return pathname === `${subjectPageUrl}/start-quiz` ? activity : null;
}

type QuizTracking = {
   subjectInformation: string;
   sourceId: string;
   day: string;
   planId?: string;
   sessionId?: string;
   taskId?: string;
};

type QuizUpdate =
   | { kind: "start" }
   | { kind: "finish"; quizId: string; score: number };

export default function SubjectStartQuiz ({ notes, noteSelected, subject, subjectLevel }: SubjectStartQuizProps) {
   const { openSplash, closeSplash } = useSplashScreen();
   const [numQuestions, setNumQuestions] = useState<string>('5');
   const [quizNoteSelected, setQuizNoteSelected] = useState<Note | undefined>(noteSelected);
   const [quizStyle, setQuizStyle] = useState<QuizStyle>("mixture");
   const [aiQuiz, setAiQuiz] = useState<Quiz | null>(null);
   const [showMoreSettings, setShowMoreSettings] = useState(false);
   
   const subjectInfo = subjectCombinator(subject, subjectLevel);
   const { activity } = useStudyActivity();

   const quizTrackingRef = useRef<QuizTracking | null>(null);

   function getQuizTracking (sourceId: string): QuizTracking {
      const subjectInformation = subjectInfo.subjectFullName;

      const planTask =
         activity?.type === "quiz" &&
         activity.noteid === sourceId &&
         activity.subjectInformation === subjectInformation
            ? activity.planTask
            : undefined;

      console.log("tracking value", {
         subjectInformation,
         sourceId,
         day: planTask?.studyDay ?? getToday(),
         planId: planTask?.planId,
         sessionId: planTask?.sessionId,
         taskId: planTask?.taskId,
      })

      return {
         subjectInformation,
         sourceId,
         day: planTask?.studyDay ?? getToday(),
         planId: planTask?.planId,
         sessionId: planTask?.sessionId,
         taskId: planTask?.taskId,
      };
   }

   function handleLoadingCreateQuiz () {
      openSplash({
         title: <>Creating Quiz</>,
         description: <>Creating your <b>{titleCase(subjectLevel)} {titleCase(subject)} {JSON.parse(quizNoteSelected?.noteJson!).title}</b> quiz...</>,
         style: "quiz",
         actions: []
      })
   }

   async function updateStudyPlanSession (tracking: QuizTracking | null, update: QuizUpdate) {
      console.log(tracking, update)
      if (!tracking) return null;

      if (update.kind === "finish" && (
         !update.quizId ||
         !Number.isFinite(update.score) ||
         update.score < 0 ||
         update.score > 100
      )) {
         return null;
      }

      return trackPlanActivity({
         ...tracking,
         type: "quiz",
         resourceId: update.kind === "finish" ? update.quizId : null,
         event: update.kind === "finish"
            ? { kind: "finish", score: update.score }
            : { kind: "start" },
      });
   }

   const createQuizAI = async (callback: Function) => {
      if (!quizNoteSelected) {
         toast.error("Please select a note");
         callback();
         return;
      }
      handleLoadingCreateQuiz();
      const sourceId = quizNoteSelected?.noteid;
      const tracking = sourceId ? getQuizTracking(sourceId) : null;

      const data = await generateUsingAi({
         prompt: buildNoteQuizPrompt({ note: quizNoteSelected.noteJson, numberOfQuestions: parseInt(numQuestions), style: quizStyle }),
         responseFormat: ResponseFormats.QuizMaker
      });

      if (data.success == false) {
         openSplash({
            title: "Error",
            description: data.error,
            style: "error",
            actions: [
               {
                  appearance: "normal",
                  action: () => createQuizAI(()=>{}),
                  label: <><RotateCcw size={18} /> Try Again</>
               }
            ],
         })
         callback();
         return;
      }
      setAiQuiz(data.data.quiz || null);
      closeSplash();
      quizTrackingRef.current = tracking;
      await updateStudyPlanSession(tracking, { kind: "start" });
   }
   
   return (
      <AppWrapper>
         <div className="box full">
            <BackpackBreadcrumb
               links={[
                  {
                     label: <>{anySubjectDefIcon} {titleCase(subjectLevel)} {titleCase(subject)}</>,
                     link: subjectInfo.subjectPageUrl
                  }
               ]}
            />

            {(aiQuiz == null) && (<>
               <div className="box full h-full dfb column align-center">
                  <ToolHeading
                     title="Start Quiz"
                     type="quiz"
                     description={
                        <span className="text-sm fit bold-500" style={{ color: subjectInfo.subjectColor }}>
                           {subjectInfo.subjectLevel} {subjectInfo.subject}
                        </span>
                     }
                  />
                  <div className="text-s full text-center">For each correct answer, you get <b className="accent-color">5</b> points</div>
                  
                  {!noteSelected && (<>
                     <Spacing />
                     <div className="box full dfb column gap-10 pd-1 align-center">
                        <div className="text-sm full bold-700 accent-color-gradient-text mw-500">Choose Note</div>
                        <ModalCustomSelect
                           title="Choose Note"
                           options={notes.map(n => ({ option: JSON.parse(n.noteJson).title, optionName: n.noteid }))}
                           onSelect={(option) => setQuizNoteSelected(notes.find(n => n.noteid === option.optionName)!)}
                        />
                     </div>
                  </>)}

                  {(noteSelected && !notes) && (
                     <div className="box full pd-2 dfb column gap-15 align-center">
                        <Card styles={HomePageCardStyles}>
                           <div className="box full dfb align-center gap-10">
                              <div className="box fit h-full pd-05 dfb align-center justify-center">
                                 <QuizIllustration size={50} />
                              </div>
                              <div className="box full dfb column">
                                 <div className="text-xs full bold-600 break-word">
                                    {JSON.parse(noteSelected.noteJson).title}
                                 </div>
                                 <div className="text-xxs full grey-5">Note</div>
                              </div>
                           </div>
                        </Card>
                     </div>
                  )}

                  {(showMoreSettings) ? (<>
                     <Spacing />
                     <div className="box full dfb column gap-10 pd-1 align-center">
                        <div className="text-sm full bold-700 accent-color-gradient-text mw-500">Number of Questions</div>
                        <div className="text-xxs full grey-5 mw-500">Default number of questions is 5</div>
                        <ModalSelect
                           title="Choose Number of Questions"
                           options={["5","10"]}
                           onSelect={option => setNumQuestions(option)}
                           defaultOption={0}
                        />
                     </div>

                     <Spacing />
                     <div className="box full dfb column gap-10 pd-1 align-center">
                        <div className="text-sm full bold-700 accent-color-gradient-text mw-500">Choose Question Style</div>
                        <ModalCustomSelect
                           title="Choose Question Style"
                           options={quizStyleIntensityOptions.map(qs => ({ option: qs.nameLabel, optionName: qs.name }) )}
                           onSelect={option => setQuizStyle(option.optionName as any)}
                           defaultOption={0}
                        />
                     </div>

                     <div className="box full pd-15 mw-500">
                        <div className="text-xs fit visible-link accent-color dfb align-center gap-5" onClick={() => setShowMoreSettings(false)}>
                           <Settings size={17} /> Hide Quiz Settings
                        </div>
                     </div>
                  </>) : (<>
                     <div className="box full pd-15 mw-500">
                        <div className="text-xs fit visible-link accent-color dfb align-center gap-5" onClick={() => setShowMoreSettings(true)}>
                           <Settings size={17} /> Show Quiz Settings
                        </div>
                     </div>
                  </>)}

                  <Spacing />
                  <div className="box full dfb column align-center">
                     <AwaitButton className="xs pdx-3 full mw-500 pd-14 tiny-shadow radius-20 accent-hover" onClick={createQuizAI}>
                        <BookCheck size={17} /> Create Quiz
                     </AwaitButton>
                  </div>
                  <Spacing size={4} />
               </div>
            </>)}

            {(aiQuiz !== null && aiQuiz !== undefined) && (<>
               <QuizViewer 
                  subject={subject}
                  subjectLevel={subjectLevel}
                  subjectTopic={JSON.parse(quizNoteSelected?.noteJson!).title}
                  noteid={quizNoteSelected?.noteid}
                  quiz={aiQuiz}
                  currentStudyActivity={activity}
                  onCompleteQuiz={async info => {
                     await updateStudyPlanSession(quizTrackingRef.current, {
                        kind: "finish",
                        quizId: info.quizId,
                        score: info.scorePercentage,
                     });
                  }}
               />
               <Spacing size={3} />
            </>)}
         </div>
      </AppWrapper>
   )
}

