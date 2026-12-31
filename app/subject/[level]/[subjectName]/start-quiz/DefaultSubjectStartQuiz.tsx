'use client'
import { generateUsingAi } from "@/app/actions/ai";
import { useSplashScreen } from "@/components/SplashScreen/SplashScreenContext";
import { titleCase } from "@/lib/str";
import { buildNoteQuizPrompt, quizMakerPrompt } from "@/prompts/quizMaker";
import { ResponseFormats } from "@/prompts/responseFormats";
import { fullSubjectBreakDown, subjectIcon } from "@/utils/subjects";
import { BookCheck, Edit2, RotateCcw, Settings } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { QuizStyle } from "@/prompts/promptExtras";
import { quizStyleIntensityOptions } from "@/utils/intensityOptions";
import { subjectCombinator } from "../clientHelper";
import type { StudyActivity } from "@/components/StudyActivity/StudyActivityContext";
import { topicSourceId, usePlanTask } from "@/components/StudyActivity/usePlanTask";
import { HomePageCardStyles } from "@/styles-extra/styles";
import { QuizIllustration } from "@/components/StudyMethodIcons/StudyMethodIcons";
import ModalSelect, { ModalCustomSelect } from "@/components/ModalSelect/ModalSelect";
import ToolHeading from "@/components/ToolHeading/ToolHeading";
import AppWrapper from "@/components/AppWrapper/AppWrapper";
import Spacing from "@/components/Spacing/Spacing";
import AwaitButton from "@/components/AwaitButton/AwaitButton";
import QuizViewer from "@/app/quiz-maker/QuizViewer";
import BackpackBreadcrumb from "@/components/BackpackBreadcrumb/BackpackBreadcrumb";
import Card from "@/components/Card/Card";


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

export default function DefaultSubjectStartQuiz ({ noteSelected, subject, subjectLevel }: { subjectTopics: string[], noteSelected: Note, subject: string, subjectLevel: string }) {
   const { openSplash, closeSplash } = useSplashScreen();
   const subjectInfo = subjectCombinator(subject, subjectLevel);

   const { current: planActivity, settings, track } = usePlanTask("quiz", subjectInfo.subjectFullName);
   const quizSourceRef = useRef<string | null>(null);

   const [numQuestions, setNumQuestions] = useState<string>(`${settings?.questions ?? 5}`);
   const [topicSelected, setTopicSelected] = useState<string | null>(planActivity?.topic || null);
   const [quizStyle, setQuizStyle] = useState<QuizStyle>(settings?.difficult ? "difficult" : "mixture");
   const [aiQuiz, setAiQuiz] = useState<Quiz | null>(null);
   // A fresh quiz starts the viewer again.
   const [quizNumber, setQuizNumber] = useState(0);
   const [showMoreSettings, setShowMoreSettings] = useState(false);

   function handleLoadingCreateQuiz () {
      openSplash({
         title: <>Creating Quiz</>,
         description: <>Creating your <b>{titleCase(subjectLevel)} {titleCase(subject)} {topicSelected!}</b> quiz...</>,
         style: subject.toLowerCase().trim(),
         actions: []
      })
   }
   
   const createQuizAI = async (callback: Function) => {
      if (noteSelected) {
         // USE ALREADY SELECTED NOTE
         if (!noteSelected) {
            toast.error("Please select a note");
            callback();
            return;
         }
         handleLoadingCreateQuiz();
         const sourceId = topicSourceId(subjectInfo.subjectFullName, topicSelected ?? JSON.parse(noteSelected.noteJson).title);

         try {
            const data = await generateUsingAi({
               prompt: buildNoteQuizPrompt({
                  note: noteSelected.noteJson, numberOfQuestions: parseInt(numQuestions), style: quizStyle
               }),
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
            setQuizNumber(number => number + 1);
            closeSplash();
            quizSourceRef.current = sourceId;
            await track({ sourceId, resourceId: null, event: { kind: "start" } });
         } catch (err) {
            openSplash({
               title: "Error",
               description: "Failed to create you a quiz",
               style: "error",
               actions: [
                  {
                     appearance: "normal",
                     action: () => createQuizAI(()=>{}),
                     label: <><RotateCcw size={18} /> Try Again</>
                  }
               ],
            })
         }
      } else {
         // USE TOPIC INSTEAD OF NOTE
         if (!topicSelected) {
            toast.error("Please select a topic");
            callback();
            return;
         }
         handleLoadingCreateQuiz();
         const sourceId = topicSourceId(subjectInfo.subjectFullName, topicSelected);

         try {
            const data = await generateUsingAi({
               prompt: quizMakerPrompt({ 
                  subjectLevel, subject, subjectTopic: topicSelected,
                  numberOfQuestions: parseInt(numQuestions), style: quizStyle
               }),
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
            setQuizNumber(number => number + 1);
            closeSplash();
            quizSourceRef.current = sourceId;
            await track({ sourceId, resourceId: null, event: { kind: "start" } });
            
         } catch (err) {
            openSplash({
               title: "Error",
               description: "Failed to create you a quiz",
               style: "error",
               actions: [
                  {
                     appearance: "normal",
                     action: () => createQuizAI(()=>{}),
                     label: <><RotateCcw size={18} /> Try Again</>
                  }
               ],
            })
         }
      }
   }
   
   return (
      <AppWrapper>
         <div className="box full">
            <BackpackBreadcrumb
               startingBackpack
               links={[
                  {
                     label: <>{subjectIcon[subjectInfo.subject]} {titleCase(subjectLevel)} {titleCase(subject)}</>,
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
                  <div className="text-s full text-center">For each correct answer, you get <b className="accent-color">50</b> points</div>
                  
                  <div className="box full mw-600">
                     {(!noteSelected && !topicSelected) && (<>
                        <Spacing />
                        <div className="box full dfb column gap-10 pd-1 align-center">
                           <div className="text-sm full bold-700 accent-color-gradient-text">Choose Topic</div>
                           <ModalSelect
                              title="Choose Topic"
                              options={subjectInfo.subjectTopics}
                              onSelect={option => setTopicSelected(option)}
                              defaultOption={topicSelected 
                                 ? subjectInfo.subjectTopics.indexOf(topicSelected) ?? undefined
                                 : undefined
                              }
                              styles={{ maxWidth: "600px" }}
                           />
                        </div>
                     </>)}

                     {(topicSelected && !noteSelected) && (
                        <div className="box full pd-2 dfb column gap-15 align-center">
                           <Card styles={HomePageCardStyles}>
                              <div className="box full dfb align-center gap-10">
                                 <div className="box fit h-full pd-05 dfb align-center justify-center">
                                    <QuizIllustration size={50} />
                                 </div>
                                 <div className="box full dfb column">
                                    <div className="text-xs full bold-600 break-word">{topicSelected}</div>
                                    <div 
                                       className="text-xxs full dfb align-center gap-5 visible-link accent-color break-word"
                                       onClick={() => setTopicSelected(null)}
                                    >
                                       <Edit2 size={18} /> Change Topic
                                    </div>
                                 </div>
                              </div>
                           </Card>
                        </div>
                     )}

                     {(!topicSelected && noteSelected) && (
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
                  </div>

                  <div className="box full mw-600">
                     {(showMoreSettings) ? (<>
                        <Spacing />
                        <div className="box full dfb column gap-10 pd-1">
                           <div className="text-sm full bold-700 accent-color-gradient-text">Number of Questions</div>
                           <div className="text-xxs full grey-5">Default number of questions is 5</div>
                           <ModalSelect
                              title="Choose Number of Questions"
                              options={["5","10"]}
                              onSelect={option => setNumQuestions(option)}
                              defaultOption={numQuestions === "10" ? 1 : 0}
                              styles={{ maxWidth: "600px" }}
                           />
                        </div>

                        <Spacing />
                        <div className="box full dfb column gap-10 pd-1">
                           <div className="text-sm full bold-700 accent-color-gradient-text">Choose Question Style</div>
                           <ModalCustomSelect
                              title="Choose Question Style"
                              options={quizStyleIntensityOptions.map(qs => ({ option: qs.nameLabel, optionName: qs.name }) )}
                              onSelect={option => setQuizStyle(option.optionName as any)}
                              defaultOption={quizStyleIntensityOptions.findIndex(style => style.name === quizStyle)}
                              styles={{ maxWidth: "600px" }}
                           />
                        </div>
                        <div className="box full pd-15">
                           <div className="text-xs fit visible-link accent-color dfb align-center gap-5" onClick={() => setShowMoreSettings(false)}>
                              <Settings size={17} /> Hide Quiz Settings
                           </div>
                        </div>
                     </>) : (<>
                        <div className="box full pd-15">
                           <div className="text-xs fit visible-link accent-color dfb align-center gap-5" onClick={() => setShowMoreSettings(true)}>
                              <Settings size={17} /> Show Quiz Settings
                           </div>
                        </div>
                     </>)}
                  </div>

                  <Spacing />
                  <div className="box full dfb column align-center mw-600">
                     <AwaitButton className="s pdx-3 full pd-14 tiny-shadow radius-20 accent-hover" onClick={createQuizAI}>
                        <BookCheck size={17} /> Create Quiz
                     </AwaitButton>
                  </div>
                  
                  <Spacing size={5} />
               </div>
            </>)}

            {(aiQuiz !== null && aiQuiz !== undefined) && (<>
               <QuizViewer 
                  key={quizNumber}
                  subject={subject}
                  subjectLevel={subjectLevel}
                  subjectTopic={noteSelected ? JSON.parse(noteSelected.noteJson).title : topicSelected! ?? ''}
                  quiz={aiQuiz}
                  currentStudyActivity={planActivity}
                  makeNewQuiz={() => createQuizAI(() => {})}
                  onCompleteQuiz={async info => {
                     if (!quizSourceRef.current) return null;
                     const tracked = await track({
                        sourceId: quizSourceRef.current, resourceId: info.quizId,
                        event: { kind: "finish", score: info.scorePercentage },
                     });
                     return tracked?.outcome ?? null;
                  }}
               />
               <Spacing size={3} />
            </>)}
         </div>
      </AppWrapper>
   )
}

