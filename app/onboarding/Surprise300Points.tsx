import { useCallback } from "react";
import { AuthButton } from "../sign-in/AuthControls";
import { PointsCounter } from "./OnboardingPointsCelebration";

// The Grxnd Hunt ends then, and its first word stops being shown.
const huntEnds = Date.parse("2027-01-01T12:00:00Z");

type Surprise300PointsProps = {
   /** The counter has reached 300. */
   onLanded: () => void;
   onContinue: () => void;
}

export default function Surprise300Points ({ onLanded, onContinue }: Surprise300PointsProps) {
   // The counter starts again if this changes, so it mustn't.
   const landed = useCallback(onLanded, []);

   return (<>
      <PointsCounter onImpact={landed} />
      <div className="auth-heading">
         <h1>Welcome to Grxnd!</h1>
         <p>You've earned your first 300 points.</p>
      </div>
      {Date.now() < huntEnds && (
         <div className="ob-word">
            <div>Also, here's your <b className="accent-color">first word</b></div>
            <h1>"MOG"</h1>
            <small>Do not forget it, I'm not showing you again</small>
         </div>
      )}
      <AuthButton onClick={onContinue}>Continue</AuthButton>
   </>)
}
