'use client'
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { pluralSuffixer } from "@/lib/str";
import RenderMarkdown from "@/components/RenderMarkdown/RenderMarkdown";

export type QuizMistake = { question: QuizQuestion; chosen: number };

/** The questions they got wrong, with their answer, the right one and why. */
export default function QuizMistakes ({ mistakes, startOpen }: { mistakes: QuizMistake[]; startOpen: boolean }) {
   const [open, setOpen] = useState(startOpen);

   return (
      <div className="quiz-mistakes">
         <button className="quiz-mistakes-toggle text-s bold-600" aria-expanded={open} onClick={() => setOpen(prev => !prev)}>
            Review {mistakes.length} {pluralSuffixer("mistake", mistakes.length, "s")}
            <motion.span style={{ display: "flex" }} initial={false} animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}><ChevronDown size={20} /></motion.span>
         </button>
         <AnimatePresence initial={false}>
            {open && (
               <motion.div
                  className="box full" style={{ overflow: "hidden" }}
                  initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}
               >
                  {mistakes.map(({ question, chosen }, index) => (
                     <div key={index} className="quiz-mistake no-trans">
                        <div className="text-xs full bold-500"><RenderMarkdown content={question.question} /></div>
                        <div className="text-t full grey-5">Your answer</div>
                        <div className="text-xs full quiz-mistake-wrong"><RenderMarkdown content={question.options[chosen]} /></div>
                        <div className="text-t full grey-5">Right answer</div>
                        <div className="text-xs full quiz-mistake-right"><RenderMarkdown content={question.options[question.answerIndex]} /></div>
                        <div className="text-xxs full" style={{ whiteSpace: "pre-line" }}><RenderMarkdown content={question.answerExplanation} /></div>
                     </div>
                  ))}
               </motion.div>
            )}
         </AnimatePresence>
      </div>
   )
}
