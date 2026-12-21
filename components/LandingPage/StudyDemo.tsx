"use client";
import {useState} from "react";
import {Arrow,Brand} from "./Brand";

const icons = [
 "M3 10L12 3l9 7v11h-6v-7H9v7H3Z",
 "M5 5h14q2 0 2 3v12H3V8q0-3 2-3M8 2v6m8-6v6M3 11h18",
 "M4 21V9a8 7 0 0116 0v12ZM8 21v-7h8v7M9 9h6",
 "M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z",
 "M4 20V10m8 10V4m8 16v-7",
 "M5 2h10l4 4v16H5ZM9 11h6m-6 5h5",
 "M7 3h14v14H7ZM3 7v14h14",
 "M8 8a4 4 0 118 0c0 4-4 3-4 7m0 4v.3"
];
function Icon({i}:{i:number}){
 return <svg className="GrxndLandingDemoIcon" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[i]}/></svg>
}
const tasks=["Review notes","Practise flashcards","Take a quiz"];
export default function StudyDemo(){
 const [task,setTask]=useState(-1);
 const [done,setDone]=useState<number[]>([]);
 const [answer,setAnswer]=useState("");
 function start(i:number){setTask(i);setAnswer("")}
 const finished=task===0 || (task===1 && !!answer) || answer==="Nucleus";
 return <>
 <section className="GrxndLandingStudyDemo" id="grxnd-landing-demo" aria-label="Interactive sample study plan" aria-describedby="grxnd-landing-demo-disclaimer">
   <aside className="GrxndLandingDemoSidebar"><Brand/>{["Study plan","Review notes","Flashcards","Grxnd Tutor","Progress"].map((x,i)=>
    <a className="GrxndLandingDemoSidebarLink" key={x} href={i===3?"#grxnd-landing-tools":i===4?"#grxnd-landing-score":"#grxnd-landing-demo"} onClick={()=>start(i===1||i===2?i-1:-1)}><Icon i={[1,5,6,3,4][i]}/>{x}</a>)}</aside>
   <div className="GrxndLandingDemoDashboard">
    <div className="GrxndLandingDemoHeadingRow"><h3 className="GrxndLandingDemoGreeting">Good morning, Mia <span className="GrxndLandingGreetingWave">👋</span></h3><small className="GrxndLandingDemoStatus">Interactive demo</small></div>
    <div className="GrxndLandingDemoPanelGrid">
     <article className="GrxndLandingDemoPanel">
      {task<0?<><div className="GrxndLandingDemoHeadingRow"><strong className="GrxndLandingDemoPanelTitle">Today’s study plan</strong><small className="GrxndLandingDemoStatus">{done.length} of 3 done</small></div>
       {tasks.map((x,i)=><button type="button" className="GrxndLandingDemoTask" key={x} onClick={()=>start(i)}><i className="GrxndLandingDemoTaskIcon"><Icon i={i+5}/></i><span className="GrxndLandingDemoTaskLabel">{x}<sub className="GrxndLandingDemoCaption">Higher Biology · Cell structure</sub></span>{done.includes(i)?"✓ Done":[5,10,15][i]+" min"}<Arrow/></button>)}</>:
       <div className="GrxndLandingDemoActivity">
        <div className="GrxndLandingDemoHeadingRow"><strong className="GrxndLandingDemoPanelTitle">{tasks[task]}</strong><button type="button" className="GrxndLandingActivityButton" onClick={()=>start(-1)}>Back to plan</button></div>
        <p className="GrxndLandingActivityText">{["The nucleus contains most of a plant cell’s DNA. Chloroplasts capture light energy for photosynthesis.","Where does photosynthesis take place in a plant cell?","Which part of a plant cell holds most of its DNA?"][task]}</p>
        {task===1 && (answer?<p className="GrxndLandingActivityText">In the chloroplasts.</p>:<button type="button" className="GrxndLandingActivityButton" onClick={()=>setAnswer("flip")}>Reveal answer</button>)}
        {task===2 && <>{["Chloroplast","Nucleus","Cell wall"].map(x=><button type="button" className="GrxndLandingActivityButton" key={x} onClick={()=>setAnswer(x)}>{x}</button>)}<p className="GrxndLandingActivityText" aria-live="polite">{answer && (finished?"Correct!":"Try again. Think about where the chromosomes are stored.")}</p></>}
        {finished && <button type="button" className="GrxndLandingCallToAction" onClick={()=>{setDone([...new Set([...done,task])]);start(-1)}}>Complete task <Arrow/></button>}
       </div>}
     </article>
     <article className="GrxndLandingDemoPanel GrxndLandingScorePanel" id="grxnd-landing-score"><strong className="GrxndLandingDemoPanelTitle">Exam Ready Score</strong>
       <div className="GrxndLandingExamScoreRing"><b className="GrxndLandingScoreValue">78%</b></div>
       <b className="GrxndLandingScoreSubject">Higher Biology</b><sub className="GrxndLandingDemoCaption">Up 12 points this week</sub>
     </article>
    </div>
   </div>
 </section>
 <small
   id="grxnd-landing-demo-disclaimer"
   className="GrxndLandingDemoDisclaimer"
 >
   not a 1 to 1 representation
 </small>
 </>
}
