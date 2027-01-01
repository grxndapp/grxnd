'use client'
import { useState } from "react";
import { generateUsingAi } from "../actions/ai";
import { toast } from "sonner";
import { FilePen, RotateCcw } from "lucide-react";
import { formatNumber } from "@/utils/num";
import { useSplashScreen } from "@/components/SplashScreen/SplashScreenContext";
import { useUser } from "@/hooks/useUser";
import { ResponseFormats } from "@/prompts/responseFormats";
import { saveTutorWork } from "../actions/tutor";
import essayGraderPrompt from "@/prompts/essayGrader";
import AwaitButton from "@/components/AwaitButton/AwaitButton";

type EssayGraderProps = {
   onEssayGraded: (report: EssayGradeReport, actualUserEssay: string) => void;
}

export default function EssayGrader ({ onEssayGraded }: EssayGraderProps) {
   const { user } = useUser();
   const { openSplash, closeSplash } = useSplashScreen();

   const [question, setQuestion] = useState('');
   const [actualUserEssay, setActualUserEssay] = useState('');
   const maxlength = 20000;

   function handleLoadingCreateEssay () {
      openSplash({
         title: <>Grading Essay</>,
         description: <>{user?.name}, your essay is being graded...</>,
         style: "english",
         actions: []
      })
   }

   const handleCreateEssayGradingReport = async (callback: Function) => {
      if (actualUserEssay.trim() == "") {
         toast.error("Please enter an essay")
         callback();
         return;
      }
      if (actualUserEssay.length > maxlength) {
         toast.error("Essay is too long")
         callback();
         return;
      }
      handleLoadingCreateEssay();
      try {
         const data = await generateUsingAi({
            prompt: essayGraderPrompt(question, actualUserEssay),
            responseFormat: ResponseFormats.EssayGrader,
         })
         if (data.success == false) {
            openSplash({
               title: "Error",
               description: data.error,
               style: "error",
               actions: [
                  {
                     appearance: "normal",
                     action: () => closeSplash(),
                     label: <><RotateCcw size={18} /> Try Again</>
                  }
               ],
            })
            callback()
            return;
         }
         // It can still be read now if it couldn't be kept.
         await saveTutorWork({ kind: "essay", title: question, essay: actualUserEssay, result: data.data.grader_report }).catch(() => {});
         onEssayGraded(data.data.grader_report, actualUserEssay);
         callback()
         closeSplash();
      } catch (err) {
         openSplash({
            title: "Error",
            description: "Something happened, an error occurred!",
            style: "error",
            actions: [
               {
                  appearance: "normal",
                  action: () => closeSplash(),
                  label: <><RotateCcw size={18} /> Try Again</>
               }
            ],
         })
         callback()
         return;
      }
   }

   return (
      <div className="box full dfb column gap-20">
         <div className="box full dfb column gap-5">
            <div className="text-xs full bold-600 accent-color">Essay Question</div>
            <textarea 
               name="essay-question" 
               id="essay-question" 
               className="xs pd-15 pdx-2 full h-15 radius-20"
               placeholder="Enter Essay Question (optional)"
               onChange={(e) => setQuestion(e.target.value)}
               value={question}
            />
         </div>
         <div className="box full dfb column gap-5">
            <div className="text-xs full bold-600 accent-color">Your Essay</div>
            <div className="box full pd-1">
               <textarea 
                  name="essay" 
                  id="essay" 
                  className="xs pd-2 pdx-2 full h-50 radius-20"
                  placeholder="Enter Essay"
                  onChange={(e) => setActualUserEssay(e.target.value)}
                  value={actualUserEssay}
               />
               <div className={`text-xxs pd-1 full dfb align-center justify-end ${actualUserEssay.length>maxlength && 'error-text'}`}>
                  {formatNumber(actualUserEssay.length, { useCommas: true })}/{formatNumber(maxlength, { useCommas: true })} characters
               </div>
            </div>
         </div>
         <div className="box full">
            <AwaitButton className="xxs pd-14 full radius-20" onClick={handleCreateEssayGradingReport}>
               <FilePen size={17} /> Grade Essay
            </AwaitButton>
         </div>
      </div>
   )
}
