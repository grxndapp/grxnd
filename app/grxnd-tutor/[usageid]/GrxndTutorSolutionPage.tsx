'use client'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react';
import AppWrapper from '@/components/AppWrapper/AppWrapper'
import GrxndTutorResult from '../GrxndTutorResult';
import Spacing from '@/components/Spacing/Spacing';

export default function GrxndTutorSolutionPage ({ tutorUsage }: { tutorUsage: TutorUsage }) {
   const router = useRouter();
   
   return (
      <AppWrapper>
         <div className="box full">
				<div className="text-xxl bold-800 full accent-color-gradient-dark-text">Grxnd Tutor 🎓</div>
            <div className="box full pd-1">
               <button className="xxs pd-14 pdx-2 accent-hover radius-15" onClick={() => router.push("/grxnd-tutor")}>
                  <ArrowLeft size={17} /> Back to Grxnd Tutor
               </button>
            </div>
            <GrxndTutorResult 
               imageUrl={tutorUsage.imageUrl}
               result={JSON.parse(tutorUsage.lastTutorResponse)}
               handleTakeAnother={() => router.push("/grxnd-tutor")}
            />
            <Spacing size={5} />
         </div>
      </AppWrapper>
   )
}
