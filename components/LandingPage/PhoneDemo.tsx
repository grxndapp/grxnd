"use client";
import { useState } from "react";
import { GrxndLogo } from "../Icons/Icon";
import { FlashcardsIllustration, NotesIllustration, QuizIllustration } from "../StudyMethodIcons/StudyMethodIcons";
import { Arrow, Tick } from "./Brand";

const tasks = [
   { name: "Review notes", mins: 5, Icon: NotesIllustration, text: "The nucleus holds most of a plant cell’s DNA. Chloroplasts capture light energy for photosynthesis." },
   { name: "Practise flashcards", mins: 10, Icon: FlashcardsIllustration, text: "Where does photosynthesis take place in a plant cell?" },
   { name: "Take a quiz", mins: 15, Icon: QuizIllustration, text: "Which part of a plant cell holds most of its DNA?" },
];
const options = ["Chloroplast", "Nucleus", "Cell wall"];
const rightAnswer = "Nucleus";

/** A small working study plan inside a phone, so visitors can try Grxnd before signing up. */
export default function PhoneDemo () {
   const [open, setOpen] = useState<number | null>(null);
   const [done, setDone] = useState<number[]>([]);
   const [answer, setAnswer] = useState("");

   const next = tasks.findIndex((_, i) => !done.includes(i));
   const task = open === null ? null : tasks[open];
   const canFinish = open === 0 || (open === 1 && answer !== "") || answer === rightAnswer;

   function show (index: number | null) {
      setOpen(index);
      setAnswer("");
   }

   function finish () {
      if (open !== null) setDone([...new Set([...done, open])]);
      show(null);
   }

   return <div className="lp-phone-area">
      <div className="lp-phone" role="group" aria-label="Try a sample study plan">
         <div className="lp-phone-screen">
            <div className="lp-phone-status" aria-hidden="true"><span>9:41</span><i /></div>
            <div className="lp-phone-top"><GrxndLogo size={32} /><span>Sample plan</span></div>

            {task ? <div className="lp-phone-task" key={task.name}>
               <button type="button" className="lp-phone-back" onClick={() => show(null)}>Back to plan</button>
               <task.Icon size={58} />
               <h2>{task.name}</h2>
               <p>{task.text}</p>
               {open === 1 && (answer
                  ? <p className="lp-phone-reveal">In the chloroplasts.</p>
                  : <button type="button" className="lp-phone-option" onClick={() => setAnswer("shown")}>Show the answer</button>)}
               {open === 2 && options.map(option => <button
                  type="button" key={option} className="lp-phone-option"
                  data-state={answer !== option ? undefined : option === rightAnswer ? "right" : "wrong"}
                  onClick={() => setAnswer(option)}
               >{option}</button>)}
               <p className="lp-phone-result" aria-live="polite">
                  {open === 2 && answer && (canFinish ? "Correct! The nucleus stores the DNA." : "Not quite. Have another go.")}
               </p>
               {canFinish && <button type="button" className="lp-button lp-phone-main" onClick={finish}>Done <Arrow /></button>}
            </div> : <div className="lp-phone-plan" key="plan">
               <small>Study plan</small>
               <h2>Higher Biology</h2>
               <p>Exam in 118 days</p>
               <div className="lp-phone-next">
                  {next >= 0 ? <>
                     <small>Up next for {tasks[next].mins} mins</small>
                     <strong>{tasks[next].name}</strong>
                     <span>Cell Structure</span>
                     <button type="button" className="lp-button lp-phone-main" onClick={() => show(next)}>Start <Arrow /></button>
                  </> : <>
                     <strong>That’s today done!</strong>
                     <span>Your next session is ready when you are.</span>
                     <button type="button" className="lp-button lp-phone-main" onClick={() => setDone([])}>Try it again</button>
                  </>}
               </div>
               <div className="lp-phone-heading"><strong>Today’s tasks</strong><small>{done.length} of 3 done</small></div>
               {tasks.map(({ name, mins, Icon }, i) => <button type="button" className="lp-phone-row" key={name} onClick={() => show(i)}>
                  <Icon size={30} /><span>{name}</span><small>{done.includes(i) ? "Done" : `${mins} min`}</small>
               </button>)}
            </div>}
         </div>
      </div>
      <div className="lp-float lp-float-score" aria-hidden="true"><small>Exam Ready Score</small><strong>78%</strong></div>
      <div className="lp-float lp-float-quiz" aria-hidden="true"><Tick /><span><strong>Quiz passed</strong><small>9 out of 10 on DNA Structure</small></span></div>
      <p className="lp-phone-caption">Tap Start to try it. Scores are examples.</p>
   </div>
}
