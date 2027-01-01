import { useCallback } from "react";
import { AuthButton } from "../sign-in/AuthControls";
import { PointsCounter } from "./OnboardingPointsCelebration";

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
      <AuthButton onClick={onContinue}>Continue</AuthButton>
   </>)
}
