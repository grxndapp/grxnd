'use client'
import { useState } from "react"
import { ArrowLeft, Check } from "lucide-react"
import { lms, messageOf } from "@/lib/lms/client"
import type { LmsConnection, LmsCourse } from "@/lib/lms/types"
import { CustomSpinner } from "@/components/Spinner/Spinner"

type ChooseCoursesProps = {
   connection: LmsConnection;
   courses: LmsCourse[];
   onBack?: () => void;
   onChosen: () => Promise<void>;
}

export default function ChooseCourses ({ connection, courses, onBack, onChosen }: ChooseCoursesProps) {
   const anyCurrent = courses.some(course => course.current);
   const [picked, setPicked] = useState(() => new Set(courses
      .filter(course => connection.choosing ? course.current || !anyCurrent : course.chosen).map(course => course.id)));
   const [busy, setBusy] = useState(false);
   const [error, setError] = useState<string | null>(null);

   const groups = [
      { title: "This year", courses: courses.filter(course => course.current) },
      { title: anyCurrent ? "Older courses" : "Your courses", courses: courses.filter(course => !course.current) },
   ].filter(group => group.courses.length);

   function toggle (id: string) {
      const next = new Set(picked);
      if (!next.delete(id)) next.add(id);
      setPicked(next);
   }

   async function save () {
      setBusy(true);
      setError(null);
      try {
         await lms("choose", { connectionId: connection.id, courseIds: [...picked] });
         await onChosen();
      } catch (problem) {
         setError(messageOf(problem));
         setBusy(false);
      }
   }

   return (<>
      {onBack && <button className="xxs pd-12 pdx-2 radius-20 outline-black tiny-shadow connect-back" onClick={onBack}><ArrowLeft size={17} /> Back</button>}
      <div className="text-xl bold-700 full accent-color-gradient-dark-text">Choose your courses</div>
      <div className="text-xxs grey-5 full">Pick the ones you want in Grxnd. You can change this any time.</div>
      {error && <div className="connect-error" role="alert">{error}</div>}
      {groups.map(group => (
         <div key={group.title} className="connect-list">
            <div className="text-xxs bold-600 full">{group.title}</div>
            {group.courses.map(course => (
               <button key={course.id} className="connect-row" role="checkbox" aria-checked={picked.has(course.id)} disabled={busy} onClick={() => toggle(course.id)}>
                  <span className="connect-check">{picked.has(course.id) && <Check size={16} strokeWidth={3} />}</span>
                  <span className="connect-row-text"><b>{course.name}</b></span>
               </button>
            ))}
         </div>
      ))}
      <div className="connect-save">
         <button className="xs pd-15 full radius-20 accent-hover" disabled={busy || (connection.choosing && !picked.size)} onClick={save}>
            {busy && <CustomSpinner color="#fff" size={17} />} {busy ? "Getting your files" : picked.size === 1 ? "Add 1 course" : `Add ${picked.size} courses`}
         </button>
      </div>
   </>)
}
