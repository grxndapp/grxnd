'use client'
import '@/styles/quiz.css'
import { useRouter } from 'next/navigation';
import { cloneElement, useState } from 'react'
import { toast } from 'sonner';
import { ArrowRight, ArrowRightFromLine, CircleCheck } from 'lucide-react';
import { titleCase } from '@/lib/str';
import { subjectCombinator } from '../subject/[level]/[subjectName]/clientHelper';
import { AnimatePresence, motion } from 'framer-motion';
import Spacing from '@/components/Spacing/Spacing';
import RenderMarkdown from '@/components/RenderMarkdown/RenderMarkdown';

const getProgressMessage = (score: number): { title: string; message: string, advice: string } => {
   if (score == 2) {
      return {
         title: "Excellent",
         message: "You're off to a flying start! 🔥",
         advice: "You've answered both questions correctly. Let's build on that momentum with a personalised study plan for you."
      };
   } else if (score == 1) {
      return {
         title: "Good starting point",
         message: "You've already found something to work on. 💡",
         advice: "You got one question right. We'll include the topic you struggled with in your personalised revision plan."
      };
   } else {
      return {
         title: "Let's Work",
         message: "Let's work through this together. 💙",
         advice: "These questions have given us a starting point. We'll break the difficult concepts down and help you practise them step by step."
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
   onCompleteQuiz: (score: number) => void;
}

export default function OnboardingQuizViewer ({ quiz, subject, subjectLevel, subjectTopic, onCompleteQuiz }: QuizViewerProps) {
   const router = useRouter();

   // quiz functionality
   const [quizFormDisplay, setQuizFormDisplay] = useState<'start' | 'quiz' | 'end'>('start');
   const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>(quiz);
   const [questionIndex, setQuestionIndex] = useState(0);
   const [optionChosen, setOptionChosen] = useState<number | undefined>(undefined);
   const [questionAnswered, setQuestionAnswered] = useState(false);
   const [score, setScore] = useState(0)
   const [showAnswerExplanation, setShowAnswerExplanation] = useState(false);

   const answerQuestion = () => {
      if (!quizQuestions) return;
      if (optionChosen == undefined) {
         toast.error("Please choose an option !");
      } else {
         setQuestionAnswered(true);
         if (optionChosen == quizQuestions[questionIndex].answerIndex) setScore((prev)=>prev+1);
      }
   }

   const nextQuestionBtn = async () => {
      if (!quizQuestions) return;
      setShowAnswerExplanation(false);
      if (questionIndex+1 >= quizQuestions.length) {
         setQuizFormDisplay('end');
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
                        <div className='text-l bold-700 full text-center accent-color-gradient-dark-text'>{titleCase(subjectTopic)}</div>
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
                     </div>
                  </div>
               
               </> : (quizFormDisplay == "quiz") ? <>
                  <div className="quiz-begin">
                     <div className="text-ml bold-700 pd-1 mt-05 no-trans accent-color-gradient-dark-text">{titleCase(subjectTopic)}</div>
                     <div className="text-xxxs no-trans grey-5">Question {questionIndex+1} of {quizQuestions.length}</div>
                     <div className="question text-xs pd-1 no-trans"><RenderMarkdown content={quizQuestions[questionIndex].question} /></div>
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
                  {/* once the quiz ends */}
                  <div className="text-ml text-left bold-700 pd-1 accent-color-gradient-dark-text">{subjectTopic}</div>
                  <br />
                  <div className="box dfb full">
                     <div className="text-xb bold-600 full accent-color-gradient-dark-text">{score}/{quizQuestions.length}</div>
                  </div>
                  <br />

                  <div className="text-m bold-600 text-left">{getProgressMessage(score).title}</div>
                  <div className="text-xs grey text-left pd-05">{getProgressMessage(score).message}</div>
                  <div className="text-xs grey text-left">{getProgressMessage(score).advice}</div>
                  <br />

                  <div className="actions">
                     <div className="box full">
                        <button className="s pd-15 full mw-500 radius-20 accent-hover" onClick={() => onCompleteQuiz(score)}>
                           Continue <ArrowRight size={18} />
                        </button>
                     </div>
                  </div>
               </>}
            </motion.div>
         </AnimatePresence>
      </div>
   </div>
}