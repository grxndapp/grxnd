'use client'
import { useState } from 'react';
import { HomePageCardStyles } from '@/styles-extra/styles';
import AppWrapper from '@/components/AppWrapper/AppWrapper'
import HoldToUnlock from './HoldToUnlock'
import Spacing from '@/components/Spacing/Spacing'
import Card from '@/components/Card/Card';

export default function HoldToUnlockPage () {
   const [unlocked, setUnlocked] = useState(false);
   
   return (
      <AppWrapper>
         <div className="box full dfb column align-center no-select">
            <Spacing size={3} />

            <div className="box full mw-700 dfb column align-center gap-15">

               {!unlocked ? (
                  <>
                     <div className="text-b bold-700 text-center accent-color-gradient-dark-text">How good is your timing?</div>
                     <div className="text-s full text-center">
                        Hold the bar below and release it when it
                        reaches the <b className="accent-color">5-second mark</b> to
                        unlock your next clue.
                     </div>
                     <div className="box full pd-2 dfb align-center column">
                        <Card styles={HomePageCardStyles}>
                           <HoldToUnlock onUnlocked={() => setUnlocked(true)} />
                           <div className="text-xxxs full text-center pd-2">Tap/Click to Reset</div>
                        </Card>
                     </div>
                     <div className="text-xs full text-center">Unlimited attempts. No excuses. 👀</div>
                     <div className="text-xxxs full text-center">This won't affect your 3 giveaway attempts.</div>
                  </>
               ) : (
                  <>
                     <div className="text-b bold-700 text-center accent-color-gradient-dark-text">Nailed it! 🎉</div>
                     <div className="text-s full text-center">
                        You've unlocked the clue for the second word in the Grxnd Hunt!</div>
                     <Spacing size={2} />
                     <div className="text-m bold-700 full text-center">
                        Did you watch the video? 👀
                     </div>
                     <div className="text-s full text-center">
                        What flavour were the Pringles I used as a microphone?
                     </div>
                     <div className="text-xs bold-600 accent-color full text-center">6 LETTERS</div>
                     <div className="text-xs full text-center">Arguably the worst flavour ever made 😂</div>
                  </>
               )}

            </div>

            <Spacing size={5} />
         </div>
      </AppWrapper>
   )
}
