'use client'
import Card from '@/components/Card/Card';
import EssayGradingFeedback from '@/components/EssayGradingFeedback/EssayGradingFeedback';
import { HomePageCardStyles } from '@/styles-extra/styles';
import LabReport from '../lab-grader/LabReport';
import GrxndTutorResult from './GrxndTutorResult';

export type TutorResult =
   | { type: "lab"; result: LabGradeReport }
   | { type: "essay"; result: EssayGradeReport; essay: string }
   | { type: "solve"; result: SolverResponse; imageUrl: string };

const titles: Record<TutorResult["type"], string> = { lab: "Your lab report", essay: "Your essay", solve: "Here's how to do it" };
const cardStyles = { ...HomePageCardStyles, maxWidth: "none" };

/** An answer or a marked piece of work, straight after it's made or opened again from the diary. */
export default function TutorResponse ({ response }: { response: TutorResult }) {
   return (
      <div className="tutor-rise box full dfb column gap-15">
         <Card styles={cardStyles}>
            <div className="text-ml bold-700 full accent-color-gradient-dark-text">{titles[response.type]}</div>
            <div className="text-xs full">{response.type === "solve" ? "Go through it one step at a time." : "Here's what's good and what to improve."}</div>
         </Card>
         {response.type === "lab" ? <Card styles={cardStyles}><LabReport labReportGrade={response.result} /></Card>
            : response.type === "essay" ? <EssayGradingFeedback essayText={response.essay} essayFeedback={response.result} />
            : <GrxndTutorResult imageUrl={response.imageUrl} result={response.result} />}
      </div>
   )
}
