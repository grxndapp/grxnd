'use client'

import { useRouter } from "next/navigation"
import { useModal } from "../Modal/ModalContext";

export function ThirdWordHint () {
   return (
      <div className="box full pd-1 dfb column align-center gap-10 text-center no-select">
         <div className="text-l full bold-700">Well, well, well... 👀</div>
         <div className="text-xs full">You've been looking at me this whole time. Let's see how Scottish you really are.</div>
         <div className="box fit radius-20 pd-15 pdx-15" style={{ background: "var(--accent-color-30)" }}>
            <div className="text-xs full">I'm orange but I'm not a fruit.</div>
            <div className="text-xs full">I'm made from girders, or so they say.</div>
            <div className="text-xs full">Some call me Scotland's other national drink.</div>
            <div className="text-xs full bold-600">What am I?</div>
         </div>
         <div className="text-xs full">The answer to this riddle is the third word in the Grxnd Hunt.</div>
         <div className="text-xs full">6 letters. No spaces. No hyphens.</div>
         <button className="xs pd-15 radius-20 accent-hover full" onClick={close}>
            I've got it!
         </button>
      </div>
   )
}

export function FourthCodeFound () {
   const router = useRouter();
   const { close } = useModal();

   return (
      <div className="box full pd-1 dfb column align-center gap-10 text-center no-select">
         <div className="text-l full bold-700">You actually did it! 🏆</div>
         <div className="text-xs full">3,500 points. That's some serious Grxnding.</div>
         <div className="text-xs full">You've earned yourself the final piece of the Grxnd Hunt.</div>
         <div className="box fit radius-20 pd-15 pdx-15" style={{ background: "var(--accent-color-30)" }}>
            <div className="text-xl bold-700 full">7392</div>
         </div>
         <div className="text-xs full">Keep this number safe. You're one step closer to winning £100.</div>
         <button className="xs pd-15 radius-20 accent-hover full" onClick={() => {
            close();
            router.push("/giveaway");
         }}>
            Go to Grxnd Hunt
         </button>
      </div>
   )
}
