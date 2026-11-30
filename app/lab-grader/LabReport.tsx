'use client'
import ProgressRing from "@/components/ProgressRing/ProgressRing"
import Spacing from "@/components/Spacing/Spacing"

export default function LabReport ({ labReportGrade }: { labReportGrade: LabGradeReport }) {
   return (
      <div className="box full dfb column gap-30">
         <div className="box full dfb column gap-10">
            <div className="text-ml bold-700 full accent-color-gradient-text">Overall Score</div>
            <ProgressRing
               progress={labReportGrade.overall_score*10}
               color={"#1121ff"}
            />
            <div className="text-xs full">{labReportGrade.comments}</div>
         </div>

         <div className="box full dfb column gap-10">
            <div className="text-ml bold-700 full accent-color-gradient-text">Strengths</div>
            <div className="box full dfb column gap-10">
               {labReportGrade.strengths.map((strength, index) => (
                  <div key={index} className="text-xs full line-height-15">{strength}</div>
               ))}
            </div>
         </div>

         <div className="box full dfb column gap-10">
            <div className="text-ml bold-700 full accent-color-gradient-text">Improvements</div>
            <div className="box full dfb column gap-20">
               {labReportGrade.improvements.map((improvement, index) => (
                  <div key={index} className="box full">
                     <div className="text-s bold-600 full">{improvement.title}</div>
                     <div className="text-xs full line-height-16">{improvement.improvement}</div>
                  </div>
               ))}
            </div>
         </div>

         <Spacing size={4} />
      </div>
   )
}
