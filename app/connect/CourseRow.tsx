'use client'
import "./connect.css"
import { ChevronRight, GraduationCap } from "lucide-react"
import { customSubjectToPastelColor } from "@/utils/subjects"
import type { LmsCourse } from "@/lib/lms/types"

export function CourseRow ({ course, onOpen }: { course: LmsCourse; onOpen: () => void }) {
   return (
      <button className="connect-row" onClick={onOpen}>
         <span className="connect-icon" style={{ background: customSubjectToPastelColor(course.name), color: "black" }}><GraduationCap size={20} /></span>
         <span className="connect-row-text">
            <b>{course.name}</b>
            <span>{course.materials === 0 ? "No files yet" : course.materials === 1 ? "1 file" : `${course.materials} files`}</span>
         </span>
         <ChevronRight size={20} />
      </button>
   )
}
