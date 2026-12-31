"use client";
import { useState } from "react";
import GrxndTutor, { type TutorMode } from "./GrxndTutor";

const tools: { mode: TutorMode, title: string, text: string }[] = [
   { mode: "solve", title: "Solver", text: "Stuck halfway through a question? Upload a photo and work through the steps together." },
   { mode: "essay", title: "Essay grader", text: "Get feedback on your argument, structure and evidence before you hand it in." },
   { mode: "lab", title: "Lab report grader", text: "Check how clearly you’ve explained your method, results and conclusion." },
];

export default function StudyTools () {
   const [active, setActive] = useState(0);
   return <section className="lp-section" id="tutor">
      <div className="lp-wrap lp-tutor">
         <div className="lp-tutor-art"><GrxndTutor mode={tools[active].mode} size={320} /></div>
         <div>
            <h2 className="lp-title">Stuck? <span>Ask Grxnd Tutor.</span></h2>
            {tools.map(({ mode, title, text }, i) => <button
               type="button" key={mode} className="lp-tool" aria-expanded={i === active} onClick={() => setActive(i)}
            >
               <strong>{title}</strong>
               <span className="lp-tool-body"><span>{text}</span></span>
            </button>)}
         </div>
      </div>
   </section>
}
