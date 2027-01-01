'use client'
import { useEffect, useRef } from "react";
import { ArrowLeft } from "lucide-react";
import StudyBook from "@/components/StudyBook/StudyBook";
import StudyCue from "@/components/StudyBook/StudyCue";
import type { Mood } from "@/lib/onboardingScenes";
import type { Cue } from "@/lib/studyCues";

type TutorSceneProps = {
   mood: Mood;
   cue: Cue;
   says: string;
   /** The book hops each time this goes up. */
   hops: number;
   onBack?: () => void;
}

/** Grxnd's book standing on the card below it. One book stays for the whole page and reacts to what's open. */
export default function TutorScene ({ mood, cue, says, hops, onBack }: TutorSceneProps) {
   const hopRef = useRef<HTMLDivElement>(null);

   function hop () {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      hopRef.current?.animate([
         { transform: "none" },
         { transform: "translateY(2%) scale(1.07, .93)", offset: 0.18 },
         { transform: "translateY(-13%) scale(.96, 1.04)", offset: 0.5 },
         { transform: "translateY(1%) scale(1.05, .95)", offset: 0.82 },
         { transform: "none" },
      ], { duration: 620, easing: "ease-in-out" });
   }

   useEffect(() => { if (hops) hop(); }, [hops]);

   return (
      <div className="tutor-scene no-select">
         <div className="tutor-glow" aria-hidden="true"><i /><i /></div>
         <div className="tutor-book" onClick={hop}><div ref={hopRef}><StudyBook mood={mood} /></div></div>
         <StudyCue cue={cue} />
         <div className={`tutor-bubble ${onBack ? "beside-back" : ""}`} aria-live="polite"><p key={says}>{says}</p></div>
         {onBack && <button className="tutor-back outline-black tiny-shadow" onClick={onBack} aria-label="Back to Grxnd Tutor"><ArrowLeft size={19} /></button>}
      </div>
   )
}
