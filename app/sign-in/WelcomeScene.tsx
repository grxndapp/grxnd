'use client'
import { useEffect, useRef } from "react";
import { Flame, FlaskConical } from "lucide-react";
import StudyBook from "@/components/StudyBook/StudyBook";
import StudyCue from "@/components/StudyBook/StudyCue";
import WavingBook from "@/components/WavingBook/WavingBook";
import type { Scene } from "@/lib/onboardingScenes";

type WelcomeSceneProps = {
   says: string;
   /** The floating tiles, on the first sign-in screens. */
   tiles?: boolean;
   /** In onboarding: what the book is doing, and the picture that floats beside it. */
   scene?: Scene;
   /** The book hops each time this goes up. */
   hops?: number;
   /** Drawn over the scene but under the sheet. */
   children?: React.ReactNode;
}

/**
 * The scene behind sign-in and onboarding: Grxnd's book, a speech bubble and floating tiles. Where
 * things stand comes from the CSS variables useSceneLayout sets on .auth, so it moves with the sheet.
 */
export default function WelcomeScene ({ says, tiles = false, scene, hops = 0, children }: WelcomeSceneProps) {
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
      <div className="auth-scene">
         <div className="auth-pattern" />
         <div className="auth-glow"><i /><i /></div>
         <div className="auth-hill" />
         {!scene && (
            <div className="auth-tiles" data-on={tiles} aria-hidden="true">
               <div><span>x²</span></div>
               <div><span>100%</span></div>
               <div><span><Flame size={26} fill="currentColor" /></span></div>
               <div><span><FlaskConical size={25} strokeWidth={2.4} /></span></div>
            </div>
         )}
         <div className="auth-book" onClick={hop}>
            <div ref={hopRef}>{scene ? <StudyBook mood={scene.mood} /> : <WavingBook />}</div>
         </div>
         {scene && <StudyCue cue={scene.cue} />}
         <div className="auth-bubble" aria-live="polite"><p key={says}>{says}</p></div>
         {children}
      </div>
   )
}
