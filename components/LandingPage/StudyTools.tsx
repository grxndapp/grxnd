"use client";
import {useState} from "react";
import GrxndTutor from "./GrxndTutor";

const tools = [
 ["solve","Solver","Stuck halfway through a question? Upload a photo and work through the steps with Grxnd Tutor."],
 ["essay","Essay grader","Get feedback on your argument, structure and evidence before you hand in your essay."],
 ["lab","Lab report grader","Check how clearly you’ve explained your method, results and conclusion."]
] as const;
export default function StudyTools(){
 const [active,setActive]=useState(0);
 return <section id="grxnd-landing-tools" className="GrxndLandingContentSection GrxndLandingStudyToolsSection">
  <span className="GrxndLandingSectionLabel">Grxnd Tutor</span><h2 className="GrxndLandingSectionHeading">When you get stuck.</h2>
  <div className="GrxndLandingTutorLayout">
    <div className="GrxndLandingTutorOptions">{tools.map((t,i)=><button type="button" className="GrxndLandingTutorToolButton" key={t[0]} aria-expanded={i===active} onClick={()=>setActive(i)}><strong className="GrxndLandingTutorToolTitle">{t[1]}</strong><span className="GrxndLandingTutorToggle">{active===i?"−":"+"}</span>{i===active&&<p className="GrxndLandingStudyToolsDescription">{t[2]}</p>}</button>)}</div>
    <div className="GrxndLandingTutorPreview"><GrxndTutor mode={tools[active][0]} size={300}/></div>
  </div>
 </section>
}