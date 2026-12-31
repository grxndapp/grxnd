'use client'
import "./ChooseGrade.css"
import { targetGrades } from "@/utils/studyEngine";

/** The grade a study plan aims for. It sets how well they have to do on each quiz. */
export default function ChooseGrade ({ value, onChange }: { value: string | null; onChange: (grade: string) => void }) {
   return (
      <div className="choose-grade" role="radiogroup" aria-label="Target grade">
         {targetGrades.map(grade => (
            <button
               key={grade} type="button" role="radio" aria-checked={value === grade}
               className={`text-m bold-700 ${value === grade ? "selected" : ""}`} onClick={() => onChange(grade)}
            >
               {grade}
            </button>
         ))}
      </div>
   )
}
