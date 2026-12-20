'use client'
import './ToolHeading.css'
import { ReactNode } from 'react';
import { FlashcardMakingLoader, NoteMakingLoader, QuizLoader, StudyPlannerLoader } from '../SubjectLoaders/SubjectLoaders';

type ToolHeadingProps = {
   title: string;
   description: ReactNode | string;
   type: "notes" | "flashcards" | "quiz" | "study-plan";
   noLoader?: boolean;
}

export default function ToolHeading ({ title, description, type, noLoader }: ToolHeadingProps) {
   const headingIconsSize = 100;
   const headingIcons: Record<ToolHeadingProps['type'], ReactNode> = {
      "notes": <NoteMakingLoader size={headingIconsSize} />,
      "flashcards": <FlashcardMakingLoader size={headingIconsSize} />,
      "quiz": <QuizLoader size={headingIconsSize} />,
      "study-plan": <StudyPlannerLoader size={headingIconsSize} />,
   }

   return (
      <div className='box full dfb column no-select'>
         <div className="box full dfb column gap-5">
            {(!noLoader) && (<div className="box full dfb align-center justify-center">{headingIcons[type]}</div>)}
            <div className="text-xl full bold-700 accent-color-gradient-dark-text text-center">{title}</div>
         </div>
         <div className="text-s full dfb align-center justify-center text-center">{description}</div>
      </div>
   )
}
