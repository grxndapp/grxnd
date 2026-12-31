'use client'
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { toast } from "sonner";
import { updateStudySchedule } from "@/app/actions/study-plan";
import { formatDuration } from "@/utils/date";
import { getStudyDays, MAX_SESSION_MINUTES, weekdays } from "@/utils/studyPlan";
import { gradeOf } from "@/utils/studyEngine";
import ChooseGrade from "@/components/ChooseGrade/ChooseGrade";
import AppWrapper from "@/components/AppWrapper/AppWrapper";
import AwaitButton from "@/components/AwaitButton/AwaitButton";
import ChooseDays from "@/components/Calendar/ChooseDays";
import StudyDurationSlider from "@/components/Calendar/StudyDurationSlider";
import SwipeChange from "@/components/UI/SwipeChange/SwipeChange";
import Spacing from "@/components/Spacing/Spacing";

type EditStudyPlanPageProps = {
   planId: string;
   subject: string;
   days: number[];
   minutes: number;
   targetGrade: string | null;
}

export default function EditStudyPlanPage ({ planId, subject, days, minutes, targetGrade }: EditStudyPlanPageProps) {
   const router = useRouter();
   const planUrl = `/study-plans/${encodeURIComponent(planId)}`;
   const currentDays = Object.keys(weekdays).filter(day => days.includes(weekdays[day]));

   const [studyDays, setStudyDays] = useState<string[]>(currentDays);
   const [sessionMinutes, setSessionMinutes] = useState(minutes);
   const [grade, setGrade] = useState<string | null>(gradeOf(targetGrade));

   async function handleSave (callback: Function) {
      if (!studyDays.length) {
         toast.error("Please choose at least one day");
         callback();
         return;
      }
      const saved = await updateStudySchedule(planId, {
         days: getStudyDays(studyDays), minutes: sessionMinutes, ...(grade ? { targetGrade: grade } : {}),
      }).catch(() => false);
      if (saved) {
         toast.success("Updated Study Plan");
         router.replace(planUrl);
      } else {
         toast.error("Failed to update study plan");
         callback();
      }
   }

   return (
      <AppWrapper>
         <div className="box full pd-1 dfb column gap-05 align-center no-select">
            <Spacing size={1} />
            <div className="text-xxl full text-center bold-700 accent-color-gradient-dark-text line-height-12">Edit Study Plan</div>
            <div className="text-s full pd-1 text-center line-height-12">Change how you study <b>{subject}</b></div>

            <div className="text-m full text-center bold-600 mt-2">Target Grade</div>
            <div className="box full pd-15 dfb justify-center">
               <ChooseGrade value={grade} onChange={setGrade} />
            </div>

            <div className="text-m full text-center bold-600 mt-2">Study Days</div>
            <div className="box full pd-15 dfb justify-center">
               <ChooseDays defaultDays={currentDays} onSelect={setStudyDays} />
            </div>

            <div className="text-m full text-center bold-600 mt-2">Study Length</div>
            <div className="box full mt-1 dfb justify-center mw-500">
               <SwipeChange itemKey={sessionMinutes} className="text-xl bold-700">
                  {formatDuration(sessionMinutes)}
               </SwipeChange>
            </div>
            <div className="box full pd-15 dfb justify-center mw-500">
               <StudyDurationSlider value={sessionMinutes} onChange={setSessionMinutes} max={MAX_SESSION_MINUTES} />
            </div>

            <div className="box full pd-15 dfb column gap-10 mw-500">
               <AwaitButton className="xs pd-15 full accent-hover radius-20" onClick={handleSave}>
                  Save <Check size={17} />
               </AwaitButton>
               <button className="xs pd-15 full outline-black tiny-shadow radius-20" onClick={() => router.push(planUrl)}>
                  <ArrowLeft size={17} /> Back
               </button>
            </div>
         </div>
      </AppWrapper>
   )
}
