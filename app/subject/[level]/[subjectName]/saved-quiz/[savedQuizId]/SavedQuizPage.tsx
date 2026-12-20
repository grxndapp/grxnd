'use client'
import AppWrapper from "@/components/AppWrapper/AppWrapper"
import Card from "@/components/Card/Card"
import ProgressBar from "@/components/ProgressBar/ProgressBar"
import RenderMarkdown from "@/components/RenderMarkdown/RenderMarkdown"
import Spacing from "@/components/Spacing/Spacing"
import BackpackBreadcrumb from "@/components/BackpackBreadcrumb/BackpackBreadcrumb"
import { titleCase } from "@/lib/str"
import { HomePageCardStyles, QuizQuestionReviewCardStyles } from "@/styles-extra/styles"
import { subjectIcon } from "@/utils/subjects"
import { useRouter } from "next/navigation"
import { subjectCombinator } from "../../clientHelper"
import { ChevronLeft, ChevronRight, Edit3 } from "lucide-react"
import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { scrollAllToTop } from "@/utils/ui"

function questionTypeFormatting (type: string) {
   if (type.includes('1')) {
      return <><b style={{color: "#ffabab"}}>A type question</b></>
   } else if (type.includes('2')) {
      return <><b style={{color: "#ffac69   "}}>B type question</b></>
   } else if (type.includes('3')) {
      return <><b style={{color: "#4ac76b"}}>C type question</b></>
   }
}

export default function SavedQuizPage ({ subject, subjectLevel, savedQuiz }: { savedQuiz: SavedQuiz, subjectLevel: string, subject: string }) {
   const subjectInfo = subjectCombinator(subject, subjectLevel);
   const [questionIndex, setQuestionIndex] = useState<number>(0);
   
   function getQuizQuestion () {
      return JSON.parse(savedQuiz.quizJson)[questionIndex];
   }

   function previousQuestion () {
      setQuestionIndex(prev => {
         return prev > 0 ? prev-1 : 0
      })
      scrollAllToTop();
   }

   function nextQuestion () {
      const quizLength = JSON.parse(savedQuiz.quizJson).length
      setQuestionIndex(prev => {
         return (prev < (quizLength-1)) ? prev+1 : quizLength-1
      })
      scrollAllToTop();
   }

   return (
      <AppWrapper>
         <div className="box full">
            <BackpackBreadcrumb
               links={[{
                  label: <><Edit3 size={17} /> {titleCase(subjectLevel)} {titleCase(subject)} Saved Quizzes</>,
                  link: `${subjectInfo.subjectPageUrl}/saved-quizzes`
               }]}
            />

            <div className="box full dfb column">
               <div className="text-xl bold-700 full" style={{ color: subjectInfo.subjectColor }}>
                  {savedQuiz.topic}
               </div>
               <div className="text-s bold-500 full">{savedQuiz.subjectLevel} {savedQuiz.subject}</div>
            </div>

            <div className="box full pd-1 dfb column align-center gap-5">
               <div className="text-s full bold-500">
                  You scored <b style={{ color: subjectInfo.subjectColor }}>{Math.round((savedQuiz.score/JSON.parse(savedQuiz.quizJson).length)*100)}%</b>
               </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
               <motion.div 
                  key={questionIndex}
                  className="box full pd-1 dfb column gap-20"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.1, ease: "easeInOut" }}
               >
                  <Card styles={{ ...HomePageCardStyles, maxWidth: "none" }}>
                     <div className="box full pd-1">
                        <div className="text-xs full bold-600 accent-color">Question {questionIndex+1}</div>
                        <div className="text-xs full pd-05"><RenderMarkdown content={getQuizQuestion().question} /></div>
                        <div className="text-xxs no-trans">{questionTypeFormatting(getQuizQuestion().questionType)}</div>
                        <Spacing />
                        <div className="text-xs full bold-600 accent-color">Answer</div>
                        <div className="text-xs pd-05" style={{ whiteSpace: "pre-line" }}>
                           <RenderMarkdown content={getQuizQuestion().answerExplanation} />
                        </div>
                     </div>
                  </Card>
               </motion.div>
            </AnimatePresence>

            <div className="box full pd-1 dfb gap-10 mw-600">
               {(questionIndex > 0) && (
                  <button className="xs pd-15 pdx-2 radius-20 outline-black tiny-shadow" onClick={previousQuestion}>
                     <div className="box hide-on-mobile dfb align-center"><ChevronLeft size={17} /></div>
                     Previous
                  </button>
               )}
               {(questionIndex < (JSON.parse(savedQuiz.quizJson).length-1)) && (
                  <button className="xs pd-15 pdx-2 radius-20 accent-hover" onClick={nextQuestion}>
                     Next <ChevronRight size={17} />
                  </button>
               )}
            </div>
            
            <Spacing size={4} />
         </div>
      </AppWrapper>
   )
}
