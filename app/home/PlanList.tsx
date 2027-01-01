'use client'
import Link from "next/link";
import { ChevronRight, GraduationCap, Plus } from "lucide-react";
import { RowText } from "@/components/StudyPlanCard/TodayCard";
import type { StudyPlan } from "@/types/global2";
import { formatStudyDays } from "@/utils/studyPlan";

const examDay = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** Plans with nothing left today, and the way to make a new one, in one list. */
export default function PlanList ({ plans, all }: { plans: StudyPlan[]; all: boolean }) {
   return (
      <div className="today-plans">
         <h2>{all ? "Your Study Plans" : plans.length ? "Other Study Plans" : "Study Plans"}</h2>
         <div className="today-card">
            {plans.map((plan, i) => (
               <Link key={plan.planId} href={`/study-plans/${encodeURIComponent(plan.planId)}`} className={`today-row ${i ? "line" : ""}`}>
                  <span className="today-icon"><GraduationCap size={19} /></span>
                  <RowText
                     name={plan.subjectInformation!}
                     note={`${formatStudyDays(plan.days)} · ${plan.examDate ? `Exam ${examDay.format(new Date(plan.examDate))}` : "No exam date"}`}
                  />
                  <ChevronRight size={19} />
               </Link>
            ))}
            <Link href="/study-plans/create" className={`today-row ${plans.length ? "line" : ""}`}>
               <span className="today-icon"><Plus size={19} /></span>
               <RowText name="Create a study plan" />
               <ChevronRight size={19} />
            </Link>
         </div>
      </div>
   )
}
