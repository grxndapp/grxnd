"use client";
import * as L from "./GrxndOnboardingLoaders";


const animationSize = 240;
const animations: Record<string, React.ReactNode> = {
   welcome: <L.WelcomeLoader size={animationSize} />,
   student: <L.StudentLoader size={animationSize} />,
   subject: <L.SubjectLoader size={animationSize} />,
   topic: <L.TopicLoader size={animationSize} />,
   assessment: <L.AssessmentLoader size={animationSize} />,
   week: <L.WeekLoader size={animationSize} />,
   timer: <L.TimerLoader size={animationSize} />,
   starting: <L.StartingLoader size={animationSize} />,
   recall: <L.RecallLoader size={animationSize} />,
   application: <L.ApplicationLoader size={animationSize} />,
   procrastination: <L.ProcrastinationLoader size={animationSize} />,
   challenge: <L.ChallengeLoader size={animationSize} />,
   exploring: <L.ExploringLoader size={animationSize} />,
   feedback: <L.FeedbackLoader size={animationSize} />,
   try_again: <L.TryAgainLoader size={animationSize} />,
   after_hint: <L.AfterHintLoader size={animationSize} />,
   walkthrough_complete: <L.WalkthroughCompleteLoader size={animationSize} />,
   next: <L.NextLoader size={animationSize} />,
};

export default function GrxndLoadersDemo() {
   return (
      <main style={{fontFamily:"system-ui",padding:24,background:"#f4f9ff",minHeight:"100vh"}}>
         <h1>Grxnd looping loaders</h1>
         <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,240px),1fr))",gap:16}}>
            {Object.keys(animations).map((animationKey, index) => {
               const Component = animations[animationKey];
               return <section key={index} style={{background:"white",borderRadius:20,padding:16}}>
                  <h2 style={{fontSize:14,color:"#285A9A"}}>{animationKey}</h2> {Component}
               </section>
            })}
         </div>
      </main>
   );
}
