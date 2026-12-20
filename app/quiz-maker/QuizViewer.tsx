'use client'
import '@/styles/quiz.css'
import { useRouter } from 'next/navigation';
import { cloneElement, useEffect, useState } from 'react'
import { toast } from 'sonner';
import { ArrowRightFromLine, CircleCheck, RotateCcw, TrendingUp } from 'lucide-react';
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
import { StudyPlanIllustration } from '@/components/StudyMethodIcons/StudyMethodIcons';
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
   onCompleteQuiz?: (info: { quizId: string, scorePercentage: number, score: number }) => void;
}

export default function QuizViewer ({
   noteid, quiz, subject, subjectLevel, subjectTopic, onCompleteQuiz, currentStudyActivity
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

   const answerQuestion = () => {
      if (!quizQuestions) return;
      if (optionChosen == undefined) {
         toast.error("Please choose an option !");
      } else {
         setQuestionAnswered(true);
         if (optionChosen == quizQuestions[questionIndex].answerIndex) setScore((prev)=>prev+1);
      }
   }

   useEffect(() => {
      if (quizFormDisplay == "end") {
      }
   }, [quizFormDisplay])

   const retakeQuiz = () => {
      setRetake(true)
      setScore(0)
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
         if (!retake) {
            const res: any = await saveUserQuiz({
               subjectLevel: titleCase(subjectLevel),
               subject: titleCase(subject),
               subjectTopic: titleCase(subjectTopic),
               score,
               scorePercentage: ((score/quizQuestions.length)*100),
               pointsGained: (score*SCORE_INCREMENTOR_VAL),
               quizJson: JSON.stringify(quiz),
               noteid
            })
            setSavedQuizId(res);
            if (res && onCompleteQuiz) {
               onCompleteQuiz({
                  quizId: res, score,
                  scorePercentage: ((score/quizQuestions.length)*100)
               })
            }
         }
      } else {
         setOptionChosen(undefined);
         setQuestionAnswered(false);
         setQuestionIndex((prev) => prev+1);
      }
   }

   const subjectInfo = subjectCombinator(subject, subjectLevel);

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

                        <Card styles={{ ...HomePageCardStyles, maxWidth: "600px" }}>
                           <div className="text-m bold-600 text-left accent-color">{getProgressMessage((score/quizQuestions.length)*100).title}</div>
                           <div className="text-xs grey text-left pd-05">{getProgressMessage((score/quizQuestions.length)*100).message}</div>
                           <div className="text-xs grey text-left">{getProgressMessage((score/quizQuestions.length)*100).advice}</div>
                        </Card>

                        <br />

                        <div className="actions">
                           <div className="box full dfb column align-center gap-10">

                              {currentStudyActivity ? (<>
                                 {(score/quizQuestions.length)*100 >= 70 ? (<>
                                    <button 
                                       className='xs full mw-500 pd-15 radius-20 accent-hover tiny-shadow'
                                       onClick={() => router.push(`/study-plans/${currentStudyActivity.planTask?.planId}`)}
                                    >
                                       <StudyPlanIllustration size={23} /> Continue Session
                                    </button>
                                 </>) : (<>
                                    {savedQuizId ? (<>
                                       <button 
                                          className='xs full mw-500 pd-15 radius-20 accent-hover tiny-shadow'
                                          onClick={() => router.push(`${subjectInfo.subjectPageUrl}/saved-quiz/${savedQuizId}`)}
                                       >
                                          <CircleCheck size={17} /> Check Answers
                                       </button>
                                       <button 
                                          className='xs full mw-500 pd-15 radius-20 outline-black tiny-shadow'
                                          onClick={() => router.push(`/study-plans/${currentStudyActivity.planTask?.planId}`)}
                                       >
                                          <StudyPlanIllustration size={17} /> Continue Session
                                       </button>
                                    </>) : (<>
                                       <button 
                                          className='xs full mw-500 pd-15 radius-20 accent-hover tiny-shadow'
                                          onClick={() => router.push(`/study-plans/${currentStudyActivity.planTask?.planId}`)}
                                       >
                                          <StudyPlanIllustration size={17} /> Continue Session
                                       </button>
                                       <button 
                                          className='xs full mw-500 pd-15 radius-20 outline-black tiny-shadow'
                                          onClick={retakeQuiz}
                                       >
                                          <RotateCcw size={17} /> Retake Quiz
                                       </button>
                                    </>)}
                                 </>)}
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
                     </div>
                  </div>
               </>}
            </motion.div>
         </AnimatePresence>
      </div>
   </div>
}