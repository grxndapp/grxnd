'use client'
import '@/styles/quiz.css'
import { useRouter } from 'next/navigation';
import { cloneElement, useState } from 'react'
import { toast } from 'sonner';
import { ArrowRight, ArrowRightFromLine, CircleCheck, RotateCcw, TrendingUp } from 'lucide-react';
import { saveUserQuiz } from '../actions/quiz';
import { titleCase } from '@/lib/str';
import { subjectCombinator } from '../subject/[level]/[subjectName]/clientHelper';
import { scrollAllToTop } from '@/utils/ui';
import { AnimatePresence, motion } from 'framer-motion';
import ProgressRing from '@/components/ProgressRing/ProgressRing';
import Spacing from '@/components/Spacing/Spacing';
import RenderMarkdown from '@/components/RenderMarkdown/RenderMarkdown';
import Card from '@/components/Card/Card';
import { HomePageCardStyles } from '@/styles-extra/styles';
import { StudyActivity } from '@/components/StudyActivity/StudyActivityContext';
import { trackPlanActivity } from '../actions/record-study-plan';
import type { StudyTaskOutcome } from '@/lib/recordStudyTask';
import { StudyPlanIllustration } from '@/components/StudyMethodIcons/StudyMethodIcons';
import QuizMistakes, { type QuizMistake } from './QuizMistakes';
import StudyDiagram from '@/components/StudyDiagram/StudyDiagram';


const SCORE_INCREMENTOR_VAL = 50;
const decideColor = (score: number) => {
   if (score < 40) {
      return '#ef4444'; // red-500 (bad)
   } else if (score < 75) {
      return '#f97316'; // orange-500 (fair)
   } else {
      return '#22c55e'; // green-500 (great)
   }
}

const getProgressMessage = (score: number): { title: string; message: string, advice: string } => {
   if (score < 50) {
      return {
         title: "Keep Going",
         message: "Every bit of effort counts. You're building momentum!",
         advice: "Try studying the topic again and take another quiz. Save the quiz to see where you went wrong."
      };
   } else if (score < 75) {
      return {
         title: "You're Getting There",
         message: "Nice progress. Stay focused and keep pushing!",
         advice: "Good progress but let's refine your grade, do more quizzes."
      };
   } else if (score < 90) {
      return {
         title: "Great Work",
         message: "You're almost at the top. Finish strong!",
         advice: "You're doing amazing! Keep going, Try harder topics and questions."
      };
   } else {
      return {
         title: "Excellent!",
         message: "You've crushed it. Outstanding commitment!",
         advice: "You're doing amazing! Try harder topics and set the quiz question type to the hardest."
      };
   }
 }

const questionTypeFormatting = (type: string) => {
   if (type.includes('1')) {
      return <>This is an <b style={{color: "#ffabab"}}>A type question</b></>
   } else if (type.includes('2')) {
      return <>This is a <b style={{color: "#ffac69"}}>B type question</b></>
   } else if (type.includes('3')) {
      return <>This is a <b style={{color: "#4ac76b"}}>C type question</b></>
   }
}

type QuizViewerProps = {
   quiz: Quiz;
   subjectLevel: string;
   subject: string;
   subjectTopic: string;
   noteid?: string;
   currentStudyActivity?: StudyActivity | null;
   makeNewQuiz?: () => void;
   backButton?: {
      label: React.ReactNode | string;
      href: string;
   }
   /** Resolves to how it went against the study plan's pass mark, if this quiz was one of its tasks. */
   onCompleteQuiz?: (info: { quizId: string, scorePercentage: number, score: number }) => Promise<StudyTaskOutcome | null>;
}

export default function QuizViewer ({
   noteid, quiz, subject, subjectLevel, subjectTopic, onCompleteQuiz, currentStudyActivity, makeNewQuiz
}: QuizViewerProps) {
   const router = useRouter();

   // quiz functionality
   const [quizFormDisplay, setQuizFormDisplay] = useState<'start' | 'quiz' | 'end'>('start');
   const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>(quiz);
   const [questionIndex, setQuestionIndex] = useState(0);
   const [optionChosen, setOptionChosen] = useState<number | undefined>(undefined);
   const [questionAnswered, setQuestionAnswered] = useState(false);
   const [score, setScore] = useState(0)
   const [retake, setRetake] = useState(false);
   const [showAnswerExplanation, setShowAnswerExplanation] = useState(false);
   const [savedQuizId, setSavedQuizId] = useState<string | null>(null);
   const [mistakes, setMistakes] = useState<QuizMistake[]>([]);
   const [outcome, setOutcome] = useState<StudyTaskOutcome | null>(null);
   const [marking, setMarking] = useState(false);
   const [saveFailed, setSaveFailed] = useState(false);

   const answerQuestion = () => {
      if (!quizQuestions) return;
      if (optionChosen == undefined) {
         toast.error("Please choose an option !");
      } else {
         setQuestionAnswered(true);
         if (optionChosen == quizQuestions[questionIndex].answerIndex) setScore((prev)=>prev+1);
         else setMistakes(prev => [...prev, { question: quizQuestions[questionIndex], chosen: optionChosen }]);
      }
   }

   const retakeQuiz = () => {
      setRetake(true)
      setScore(0)
      setMistakes([])
      setOutcome(null)
      setOptionChosen(undefined)
      setQuestionIndex(0)
      setQuestionAnswered(false)
      setQuizFormDisplay('quiz')
   }

   const nextQuestionBtn = async () => {
      if (!quizQuestions) return;
      scrollAllToTop();
      setShowAnswerExplanation(false);
      if (questionIndex+1 >= quizQuestions.length) {
         setQuizFormDisplay('end');
         if (!retake) await saveQuiz();
      } else {
         setOptionChosen(undefined);
         setQuestionAnswered(false);
         setQuestionIndex((prev) => prev+1);
      }
   }

   async function saveQuiz () {
      const scorePercentage = Math.round((score/quizQuestions.length)*100);
      setMarking(saveFailed || !!currentStudyActivity?.planTask);
      try {
         const res: any = await saveUserQuiz({
            subjectLevel: titleCase(subjectLevel),
            subject: titleCase(subject),
            subjectTopic: titleCase(subjectTopic),
            score, scorePercentage,
            pointsGained: (score*SCORE_INCREMENTOR_VAL),
            quizJson: JSON.stringify(quiz),
            noteid
         })
         setSavedQuizId(res);
         setSaveFailed(!res);
         if (res && onCompleteQuiz) setOutcome(await onCompleteQuiz({ quizId: res, score, scorePercentage }));
      } catch {
         setSaveFailed(true);
      } finally {
         setMarking(false);
      }
   }

   const subjectInfo = subjectCombinator(subject, subjectLevel);
   const planUrl = `/study-plans/${outcome?.planId ?? currentStudyActivity?.planTask?.planId}`;

   /** Leaves this topic for another day and goes back to the session. */
   async function moveOn () {
      const planTask = currentStudyActivity?.planTask;
      if (planTask?.sessionId && planTask.taskId && planTask.sourceId) {
         await trackPlanActivity({
            subjectInformation: currentStudyActivity!.subjectInformation, type: "quiz", resourceId: null,
            sourceId: planTask.sourceId, planId: planTask.planId, sessionId: planTask.sessionId, taskId: planTask.taskId,
            day: planTask.studyDay, event: { kind: "skip" },
         }).catch(() => null);
      }
      router.push(planUrl);
   }

   return <div className='quiz-container'>
      <div className="qc-container">
         <AnimatePresence mode="wait" initial={false}>
            <motion.div
               key={`${quizFormDisplay}${questionIndex}`}
               initial={{ opacity: 0, x: 8 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: -8 }}
               transition={{ duration: 0.2, ease: "easeOut" }}
            >
               {(quizFormDisplay == "start") ? <>
                  {/* The start of the quiz */}
                  <div className="quiz-start-box">
                     <div className="box full dfb justify-center pd-1">
                        {cloneElement(subjectInfo.subjectAnimatedIcon, { size: 160 })}
                     </div>

                     <div className="box full pd-1">
                        <div className='text-l bold-700 full text-center accent-color-gradient-dark-text'>{subjectTopic}</div>
                        <div className='text-s bold-500 full text-center'>{titleCase(subjectLevel)} {titleCase(subject)}</div>
                     </div>

                     <div className="text-xs grey text-center mb-1">
                        Once you begin this quiz, you can't go back and you must complete it.
                     </div>
                     <div className="actions">
                        <button className='xs full mw-500 radius-20 pd-15 tiny-shadow accent-hover' onClick={() => setQuizFormDisplay('quiz')}>
                           <div className="box full dfb column align-center">
                              <span className="text-xs full bold-600 dfb justify-center align-center gap-5">Start Quiz</span>
                              <div className="text-t full bold-500" style={{ opacity: 0.8 }}>Click to start now!</div>
                           </div>
                        </button>
                        <button className='xxs full mw-500 radius-20 pd-15 outline-black tiny-shadow' onClick={() => router.push('/home')}>Back to Home</button>
                     </div>
                  </div>
               
               </> : (quizFormDisplay == "quiz") ? <>
                  <div className="quiz-begin">
                     <div className="text-ml bold-700 pd-1 mt-05 no-trans accent-color-gradient-dark-text">{titleCase(subjectTopic)}</div>
                     <div className="text-xxxs no-trans grey-5">Question {questionIndex+1} of {quizQuestions.length}</div>
                     <div className="question text-xs pd-1 no-trans"><RenderMarkdown content={quizQuestions[questionIndex].question} /></div>
                     {quizQuestions[questionIndex].diagram && (
                        <div className="box full">
                           <StudyDiagram diagram={quizQuestions[questionIndex].diagram} size={300} />
                        </div>
                     )}
                     <div className="text-xxs no-trans">{questionTypeFormatting(quizQuestions[questionIndex].questionType)}</div>
                     
                     {(questionAnswered) ? <>
                        <div className={`explanation ${optionChosen == quizQuestions[questionIndex].answerIndex ? 'correct' : 'wrong'}`}>
                           <div className="explanation-title text-ml pd-1 bold-700">{optionChosen == quizQuestions[questionIndex].answerIndex ? 'Correct' : 'Wrong'} Answer</div>
                           <div className="text-xs full text-left" style={{ whiteSpace: "pre-line" }}>
                              <RenderMarkdown content={`The right answer is: ${quizQuestions[questionIndex].options[quizQuestions[questionIndex].answerIndex]}`} />
                           </div>
                           {showAnswerExplanation ? (<>
                              <div className="text-s no-trans" style={{ whiteSpace: "pre-line" }}>
                                 <RenderMarkdown content={quizQuestions[questionIndex].answerExplanation} />
                              </div>
                              <div className="text-xxs fit visible-link accent-color cursor-pointer no-trans" onClick={() => setShowAnswerExplanation(false)}>Hide Explanation</div>
                           </>) : (<>
                              <div className="text-xxs fit visible-link accent-color cursor-pointer no-trans" onClick={() => setShowAnswerExplanation(true)}>Show Explanation</div>
                           </>)}
                        </div>
                     </> : <br />}

                     <div className="options">
                        {(questionAnswered && optionChosen !== undefined) ? <>
                           {/* when the user answers the questions show the option they chose and the right one */}
                           {quizQuestions[questionIndex]
                           .options
                           .filter((o_, index) => (index == optionChosen || index == quizQuestions[questionIndex].answerIndex))
                           .map((option, index) => {
                              return <div 
                                 key={index} 
                                 className={`option ${option == quizQuestions[questionIndex].options[quizQuestions[questionIndex].answerIndex] ? 'correct' : 'wrong'}`}
                                 onClick={() => {}}
                              ><RenderMarkdown content={option} /></div>
                           })}

                        </> : <>
                           {/* list all options */}
                           {quizQuestions[questionIndex].options.map((option, index) => {
                              return <div 
                                 key={index} 
                                 className={`option ${index == optionChosen ? 'selected' : ''}`}
                                 onClick={() => setOptionChosen(index)}
                              ><RenderMarkdown content={option} /></div>
                           })}
                        </>}

                     </div><br />
                     
                     <div className="actions">
                        {(questionAnswered) 
                           ? <button className='xs full radius-20 accent-hover mw-500 pd-15 tiny-shadow' onClick={nextQuestionBtn}>
                                 <ArrowRightFromLine size={18} /> {(questionIndex+1 >= quizQuestions.length) ? 'End Quiz' : 'Next Question'}
                              </button> 
                           : <button className='xs full radius-20 accent-hover mw-500 pd-15 tiny-shadow' onClick={answerQuestion}>Submit <CircleCheck size={17} /></button>
                        }
                     </div>
                     
                     <Spacing size={3} />
                  </div>

               </> : <>
                  <div className="box full dfb column align-center">
                     {/* once the quiz ends */}
                     <div className="text-ml text-left bold-700 pd-1 accent-color-gradient-dark-text text-center">{subjectTopic}</div>
                     <br />

                     <div className="box full mw-600 dfb column align-center">
                        <div className="box dfb">
                           <ProgressRing
                              color={decideColor((score/quizQuestions.length)*100)}
                              progress={(score/quizQuestions.length)*100}
                           />
                        </div>
                        <div className="text-m bold-600 full accent-color text-center dfb justify-center align-center wrap gap-4 break-word pd-1">
                           {score*SCORE_INCREMENTOR_VAL} points
                        </div>
                        <br />

                        {marking ? (
                           <div className="text-xs full text-center grey-5 pd-2">Marking your quiz...</div>
                        ) : saveFailed ? (
                           <Card styles={{ ...HomePageCardStyles, maxWidth: "600px" }}>
                              <div className="text-m bold-600 text-left accent-color">We couldn&apos;t save this quiz</div>
                              <div className="text-xs grey text-left pd-05">Check your connection and try again, so it counts.</div>
                           </Card>
                        ) : outcome ? (
                           <motion.div className="box full" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: "easeOut" }}>
                              <Card styles={{ ...HomePageCardStyles, maxWidth: "600px" }}>
                                 <div className="text-m bold-600 text-left accent-color">{outcome.message.title}</div>
                                 <div className="text-xs grey text-left pd-05">{outcome.message.text}</div>
                              </Card>
                           </motion.div>
                        ) : (<Card styles={{ ...HomePageCardStyles, maxWidth: "600px" }}>
                           <div className="text-m bold-600 text-left accent-color">{getProgressMessage((score/quizQuestions.length)*100).title}</div>
                           <div className="text-xs grey text-left pd-05">{getProgressMessage((score/quizQuestions.length)*100).message}</div>
                           <div className="text-xs grey text-left">{getProgressMessage((score/quizQuestions.length)*100).advice}</div>
                        </Card>)}

                        <br />

                        <div className="actions">
                           <div className="box full dfb column align-center gap-10">

                              {marking ? null : saveFailed ? (
                                 <button className='xs full mw-500 pd-15 radius-20 accent-hover tiny-shadow' onClick={saveQuiz}>
                                    <RotateCcw size={17} /> Save Again
                                 </button>
                              ) : (outcome && !outcome.complete && outcome.canRetry && makeNewQuiz) ? (<>
                                 <button className='xs full mw-500 pd-15 radius-20 accent-hover tiny-shadow' onClick={makeNewQuiz}>
                                    <RotateCcw size={17} /> Try a Fresh Quiz
                                 </button>
                                 <button className='xs full mw-500 pd-15 radius-20 outline-black tiny-shadow' onClick={moveOn}>
                                    Move On for Now <ArrowRight size={17} />
                                 </button>
                              </>) : (outcome || currentStudyActivity?.planTask) ? (<>
                                 <button className='xs full mw-500 pd-15 radius-20 accent-hover tiny-shadow' onClick={() => router.push(planUrl)}>
                                    <StudyPlanIllustration size={23} /> {outcome?.sessionComplete ? "Finish Session" : "Continue Session"}
                                 </button>
                                 {(!outcome && savedQuizId) && (
                                    <button
                                       className='xs full mw-500 pd-15 radius-20 outline-black tiny-shadow'
                                       onClick={() => router.push(`${subjectInfo.subjectPageUrl}/saved-quiz/${savedQuizId}`)}
                                    >
                                       <CircleCheck size={17} /> Check Answers
                                    </button>
                                 )}
                              </>) : (<>
                                 {(score/quizQuestions.length)*100 >= 70 ? (<>
                                    <button 
                                       className='xs full mw-500 pd-15 radius-20 accent-hover tiny-shadow'
                                       onClick={() => router.push(`${subjectInfo.subjectPageUrl}/notes`)}
                                    >
                                       <TrendingUp size={17} /> Practice More
                                    </button>
                                    <button className='xs full mw-500 pd-15 radius-20 outline-black tiny-shadow' onClick={retakeQuiz}>
                                       <RotateCcw size={17} /> Retake Quiz
                                    </button>
                                 </>) : (<>
                                    <button className='xs full mw-500 pd-15 radius-20 accent-hover tiny-shadow' onClick={retakeQuiz}>
                                       <RotateCcw size={17} /> Retake Quiz
                                    </button>
                                 </>)}
                              </>)}
                           </div>
                        </div>

                        {(outcome && mistakes.length > 0) && <QuizMistakes mistakes={mistakes} startOpen={!outcome.complete} />}
                     </div>
                  </div>
               </>}
            </motion.div>
         </AnimatePresence>
      </div>
   </div>
}