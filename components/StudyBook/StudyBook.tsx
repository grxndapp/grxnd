import "./StudyBook.css";
import { useEffect, useState } from "react";
import { BookColours, BookCover, HappyFace } from "@/components/WavingBook/WavingBook";
import { faces, poses, pupils, type Mood } from "@/lib/onboardingScenes";

/**
 * The welcome screen's book, able to hold a mood: thinking, cheering, shrugging and so on. It glides
 * from one mood to the next, so the same book stays for the whole of onboarding. The mood sets CSS
 * variables, and the movement is in StudyBook.css.
 */
export default function StudyBook ({ mood }: { mood: Mood }) {
   const pose = poses[mood];
   // The new face is swapped in while the eyes are shut.
   const [face, setFace] = useState(pose.face);
   useEffect(() => {
      const timer = setTimeout(() => setFace(pose.face), 85);
      return () => clearTimeout(timer);
   }, [pose.face]);
   const lines = face === "happy" ? null : faces[face];

   const variables = {
      "--left": `${pose.left}deg`, "--left-sway": `${pose.leftSway}deg`, "--shoulder": `${pose.shoulder}deg`, "--elbow": `${pose.elbow}deg`,
      "--elbow-sway": `${pose.elbowSway}deg`, "--lean": `${pose.lean}deg`, "--bounce": `${-pose.bounce}px`, "--look": `${pose.lookX}px, ${pose.lookY}px`,
   } as React.CSSProperties;

   return (
      <svg className="sb" style={variables} viewBox="-8 24 176 166" fill="none" strokeLinejoin="round" strokeLinecap="round" role="img" aria-label="Grxnd's book">
         <BookColours />
         <ellipse className="sb-shadow" cx="79" cy="180" rx="56" ry="7" fill="url(#gxshade)" />
         <g className="sb-pop"><g className="sb-bounce"><g className="sb-lean"><g className="sb-breathe">
            <g className="sb-left"><g className="sb-left-sway">
               <path d="M44 108Q25 113 20 94" stroke="url(#gxarm)" strokeWidth="13" />
               <use href="#gxhand" x="20" y="93" />
            </g></g>
            <g className="sb-shoulder"><path d="M110 108Q127 110 133 99" stroke="url(#gxarm)" strokeWidth="13" /></g>
            <BookCover />
            <g className="sb-look">
               <g key={pose.face} className="sb-blink">
                  {lines ? pupils.map(([x, y]) => (
                     <g key={x}><ellipse cx={x} cy={y} rx="4.3" ry="6.2" fill="#24479f" /><circle cx={x + 1.4} cy={y - 2.3} r="1.6" fill="white" /></g>
                  )) : <path d="M63 98Q69 86 77 95M90 94Q97 83 104 92" stroke="url(#gxeyes)" strokeWidth="4.5" />}
               </g>
               {lines ? (<>
                  <g fill="url(#gxblush)"><ellipse cx="64" cy="107" rx="9" ry="6" /><ellipse cx="104" cy="104" rx="9" ry="6" /></g>
                  <path d={lines.brows} stroke="#24479f" strokeWidth="2.8" />
                  <path d={lines.mouth} stroke="#24479f" strokeWidth="3.4" />
               </>) : <HappyFace eyes={false} />}
            </g>
            {/* The hand is in front of the cover, so it can reach the chin when thinking. */}
            <g className="sb-shoulder"><g className="sb-elbow"><g className="sb-elbow-sway">
               <path d="M133 99Q141 91 141 70" stroke="url(#gxarm)" strokeWidth="13" />
               <use href="#gxhand" x="141" y="69" />
            </g></g></g>
         </g></g></g></g>
      </svg>
   )
}
