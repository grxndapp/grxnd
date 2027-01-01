'use client'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion';
import { titleCase } from '@/lib/str';
import { laterScenes, type Scene } from '@/lib/onboardingScenes';
import RenderMarkdown from '@/components/RenderMarkdown/RenderMarkdown';
import { AuthButton } from '../sign-in/AuthControls';
import { slide } from './slide';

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

const questionType = (type: string) => {
   if (type.includes('1')) return { label: "A type question", color: "#ffabab" };
   if (type.includes('2')) return { label: "B type question", color: "#ffac69" };
   if (type.includes('3')) return { label: "C type question", color: "#4ac76b" };
}

type QuizViewerProps = {
   quiz: Quiz;
   subjectLevel: string;
   subject: string;
   subjectTopic: string;
   onCompleteQuiz: (score: number) => void;
   /** Called whenever another page of the quiz shows, to scroll back to the top. */
   onPage: () => void;
   /** What the book does and says. `good` makes it hop. */
   onReact: (scene: Scene, says: string, good?: boolean) => void;
}

/** The two quiz questions in onboarding. The book beside them reacts to each answer. */
export default function OnboardingQuizViewer ({ quiz, subject, subjectLevel, subjectTopic, onCompleteQuiz, onPage, onReact }: QuizViewerProps) {
   const [display, setDisplay] = useState<'start' | 'quiz' | 'end'>('start');
   const [index, setIndex] = useState(0);
   const [chosen, setChosen] = useState<number | undefined>(undefined);
   const [answered, setAnswered] = useState(false);
   const [score, setScore] = useState(0);
   const [showExplanation, setShowExplanation] = useState(false);
   const question = quiz[index];
   const last = index + 1 >= quiz.length;

   // A quick second click mustn't count twice while the page is still sliding away.
   const moving = useRef(false);
   function once (run: () => void) {
      if (moving.current) return;
      moving.current = true;
      setTimeout(() => { moving.current = false; }, 400);
      run();
   }

   useEffect(() => { onPage(); }, [display, index, answered]);

   function start () {
      onReact(laterScenes.quiz, "You've got this!");
      setDisplay('quiz');
   }

   function submit () {
      if (chosen === undefined) return onReact(laterScenes.quiz, "Pick an answer first!");
      const right = chosen === question.answerIndex;
      onReact(right ? laterScenes.right : laterScenes.wrong, right ? "You got it!" : "So close!", right);
      if (right) setScore(prev => prev + 1);
      setAnswered(true);
   }

   function next () {
      if (last) onReact(laterScenes.right, score === quiz.length ? "Full marks!" : "Well done!", true);
      else onReact(laterScenes.quiz, "Next one!");
      setShowExplanation(false);
      if (last) return setDisplay('end');
      setChosen(undefined);
      setAnswered(false);
      setIndex(prev => prev + 1);
   }

   let content: React.ReactNode;
   if (display === 'start') {
      content = (<>
         <div className="auth-heading">
            <h1>{titleCase(subjectTopic)}</h1>
            <p>{titleCase(subjectLevel)} {titleCase(subject)}</p>
         </div>
         <p className="auth-note">Once you begin this quiz, you can't go back and you must complete it.</p>
         <AuthButton onClick={() => once(start)}>Start Quiz</AuthButton>
      </>);
   } else if (display === 'end') {
      const progress = getProgressMessage(score);
      content = (<>
         <div className="auth-heading">
            <h1 className="ob-score">{score}/{quiz.length}</h1>
            <h2>{progress.title}</h2>
            <p><b>{progress.message}</b></p>
            <p>{progress.advice}</p>
         </div>
         <AuthButton onClick={() => once(() => onCompleteQuiz(score))}>Continue</AuthButton>
      </>);
   } else {
      const type = questionType(question.questionType);
      content = (
         <div className="ob-quiz">
            <div className="ob-quiz-top">
               <span>Question {index + 1} of {quiz.length}</span>
               {type && <span style={{ background: type.color }}>{type.label}</span>}
            </div>
            <div className="ob-question"><RenderMarkdown content={question.question} /></div>
            {question.options.map((option, i) => {
               if (answered && i !== chosen && i !== question.answerIndex) return null;
               const state = answered ? (i === question.answerIndex ? "right" : "wrong") : "";
               return (
                  <button key={i} type="button" className={`ob-option ${state}`} aria-pressed={i === chosen} disabled={answered} onClick={() => setChosen(i)}>
                     <span className="ob-face ob-answer"><RenderMarkdown content={option} /></span>
                  </button>
               )
            })}
            {answered && (<>
               <h2 className={chosen === question.answerIndex ? "right" : "wrong"}>{chosen === question.answerIndex ? 'Correct' : 'Wrong'} Answer</h2>
               {showExplanation && <div className="ob-question"><RenderMarkdown content={question.answerExplanation} /></div>}
               <button type="button" className="auth-link" onClick={() => setShowExplanation(prev => !prev)}>{showExplanation ? "Hide Explanation" : "Show Explanation"}</button>
            </>)}
            {answered
               ? <AuthButton onClick={() => once(next)}>{last ? 'End Quiz' : 'Next Question'}</AuthButton>
               : <AuthButton onClick={() => once(submit)}>Submit</AuthButton>}
         </div>
      );
   }

   return (
      <AnimatePresence mode="wait" initial={false} custom={1}>
         <motion.div key={`${display}${index}${answered}`} className="auth-step" custom={1} variants={slide} initial="enter" animate="show" exit="leave">
            {content}
         </motion.div>
      </AnimatePresence>
   )
}
