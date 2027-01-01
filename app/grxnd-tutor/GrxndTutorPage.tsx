'use client'
import "./GrxndTutor.css"
import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useUser } from '@/hooks/useUser';
import { cues } from '@/lib/studyCues';
import { toolOf, tutorGreeting, type DiaryEntry, type ToolCard, type TutorTool } from '@/lib/tutorHome';
import { HomePageCardStyles } from '@/styles-extra/styles';
import { scrollAllToTop } from '@/utils/ui';
import AppWrapper from '@/components/AppWrapper/AppWrapper';
import Card from '@/components/Card/Card';
import Spacing from '@/components/Spacing/Spacing';
import EssayGrader from './EssayGrader';
import LabGrader from './LabGrader';
import LoadingPage from './loading';
import Solver from './Solver';
import TutorResponse, { type TutorResult } from './TutorResponse';
import TutorScene from './TutorScene';
import { TodayCard, ToolGrid, TutorDiary, type NextTask } from './TutorHome';

type GrxndTutorPageProps = {
   usageCount: number;
   /** Null if it couldn't be loaded. */
   entries: DiaryEntry[] | null;
   next: NextTask | null;
   exam: { subject: string; days: number } | null;
   offerPlan: boolean;
}

const formTexts: Record<TutorTool, string> = {
   lab: "Upload it and I'll tell you what's good and what to improve.",
   essay: "Paste it in and I'll give you a grade and tips.",
   solve: "Take or upload a photo of it and I'll explain every step.",
};

// The app has the same page: src/app/(tabs)/tutor.tsx.
export default function GrxndTutorPage ({ usageCount, entries, next, exam, offerPlan }: GrxndTutorPageProps) {
   const router = useRouter();
   const { user } = useUser();
   const { data: session } = useSession();
   // The open tool is in the address, so the browser's back button closes it.
   const opened = useSearchParams().get("tool");
   const tool = opened === "solve" || opened === "essay" || opened === "lab" ? opened : null;
   const [response, setResponse] = useState<TutorResult | null>(null);
   const [hops, setHops] = useState(0);
   const [soon, setSoon] = useState(false);
   const [now, setNow] = useState<number | null>(null);

   // Dates use the student's own clock, which the server doesn't have.
   useEffect(() => setNow(Date.now()), []);
   useEffect(() => { setResponse(null) }, [tool]);
   useEffect(() => { scrollAllToTop() }, [tool, response]);

   // "Coming soon!" goes back to the usual hello after a moment.
   useEffect(() => {
      if (!soon) return;
      const timer = setTimeout(() => setSoon(false), 3500);
      return () => clearTimeout(timer);
   }, [soon, hops]);

   if (now === null) return <LoadingPage />

   function pickTool (card: ToolCard) {
      setHops(n => n + 1);
      setSoon(!!card.soon);
      if (!card.soon) window.history.pushState(null, "", `/grxnd-tutor?tool=${card.id}`);
      else scrollAllToTop();
   }

   function show (result: TutorResult) {
      setResponse(result);
      setHops(n => n + 1);
      // The diary on the page behind now has one more line.
      router.refresh();
   }

   const greeting = tutorGreeting({ exam, hasTask: !!next, entries: entries ?? [], now });
   const scene = tool && response ? { says: "All done!", mood: "cheer" as const, cue: cues.tick } : soon ? toolOf("exam") : tool ? toolOf(tool) : greeting;
   const name = (user?.name ?? session?.user?.name ?? "there").split(" ")[0];

   return (
      <AppWrapper>
         <div className={`tutor ${tool ? "working" : ""}`}>
            <div className="tutor-main">
               <TutorScene mood={scene.mood} cue={scene.cue} says={scene.says} hops={hops} onBack={tool ? () => window.history.pushState(null, "", "/grxnd-tutor") : undefined} />
               {!tool ? (
                  <TodayCard name={name} note={greeting.note} now={now} next={next} offerPlan={offerPlan} />
               ) : response ? (
                  <TutorResponse response={response} />
               ) : (
                  <div key={tool} className="tutor-rise">
                     <Card styles={{ ...HomePageCardStyles, maxWidth: "none" }}>
                        <div className="text-ml bold-700 full accent-color-gradient-dark-text">{toolOf(tool).name}</div>
                        <div className="text-xs full mb-2">{formTexts[tool]}</div>
                        {tool === "essay" ? <EssayGrader onEssayGraded={(result, essay) => show({ type: "essay", result, essay })} />
                           : tool === "lab" ? <LabGrader onLabGraded={result => show({ type: "lab", result })} />
                           : <Solver usageCount={usageCount} onSolvedQuestion={(result, imageUrl) => show({ type: "solve", result, imageUrl })} />}
                     </Card>
                  </div>
               )}
            </div>
            {!tool && (
               <div className="tutor-side">
                  <div className="box full dfb column" style={{ gap: "12px" }}>
                     <div className="text-m bold-700 full accent-color-gradient-dark-text">What do you need?</div>
                     <ToolGrid onPick={pickTool} />
                  </div>
                  {entries && <TutorDiary entries={entries} now={now} />}
               </div>
            )}
         </div>
         <Spacing size={4} />
      </AppWrapper>
   )
}
