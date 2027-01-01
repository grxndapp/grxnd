'use client'
import "../GrxndTutor.css"
import { useRouter } from 'next/navigation'
import { cues } from '@/lib/studyCues';
import AppWrapper from '@/components/AppWrapper/AppWrapper'
import Spacing from '@/components/Spacing/Spacing';
import TutorResponse, { type TutorResult } from '../TutorResponse';
import TutorScene from '../TutorScene';

export default function GrxndTutorSolutionPage ({ tutorUsage }: { tutorUsage: TutorUsage }) {
   const router = useRouter();
   // A solved question is the answer itself. Marked work says what kind it is.
   const saved = JSON.parse(tutorUsage.lastTutorResponse);
   const response: TutorResult = saved.kind === "essay" ? { type: "essay", result: saved.result, essay: saved.essay }
      : saved.kind === "lab" ? { type: "lab", result: saved.result }
      : { type: "solve", result: saved, imageUrl: tutorUsage.imageUrl };

   return (
      <AppWrapper>
         <div className="tutor working">
            <div className="tutor-main">
               <TutorScene mood="proud" cue={cues.book} says="I kept this!" hops={0} onBack={() => router.push("/grxnd-tutor")} />
               <TutorResponse response={response} />
            </div>
         </div>
         <Spacing size={5} />
      </AppWrapper>
   )
}
