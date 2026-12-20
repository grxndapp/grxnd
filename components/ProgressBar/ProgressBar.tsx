'use client'
import "./ProgressBar.css"

export default function ProgressBar ({ percentage, color, thick }: { percentage: number, color?: string, thick?: boolean }) {
   if (thick) {
      return (
         <div className="progress-bar-thick">
            <div className="progress-thick" style={{ width: `${percentage}%`, backgroundColor: color ?? "var(--accent-color)" }} />
         </div>
      )
   } else {
      return (
         <div className="progress-bar">
            <div className="progress" style={{ width: `${percentage}%`, backgroundColor: color ?? "var(--accent-color)" }} />
         </div>
      )
   }
}