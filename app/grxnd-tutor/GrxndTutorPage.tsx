'use client'
import AppWrapper from '@/components/AppWrapper/AppWrapper';
import { getDeviceType } from '@/lib/device';
import { useEffect, useState } from 'react'

export default function GrxndTutorPage () {
   const [device, setDevice] = useState<"mobile" | "desktop" | null>(null);

   const [question, setQuestion] = useState("");
   const [solutionExplanation, setSolutionExplanation] = useState<any | null>(null);

   useEffect(() => { setDevice(getDeviceType()) }, []);
   
   return (
      <AppWrapper>
         <div className="box full">
            <div className="text-xxl bold-800 full accent-color-gradient-dark-text">Grxnd Tutor 🎓</div>
            <div className="text-sm mb-1">Give it a question and your answer and it will give you a correct answer and an explanation based on your answer</div>
         </div>
      </AppWrapper>
   )
}
