'use client'
import { HomePageCardStyles } from '@/styles-extra/styles';
import { ArrowLeft, BookCheck, Calculator, FlaskConical } from 'lucide-react';
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion';
import { scrollAllToTop } from '@/utils/ui';
import AppWrapper from '@/components/AppWrapper/AppWrapper';
import GrxndTutorResult from './GrxndTutorResult';
import Card from '@/components/Card/Card';
import Spacing from '@/components/Spacing/Spacing';
import GrxndTutorAnimation from '@/components/SubjectLoaders/GrxndTutorAnimation';
import EssayGrader from './EssayGrader';
import LabGrader from './LabGrader';
import Solver from './Solver';
import EssayGradingFeedback from '@/components/EssayGradingFeedback/EssayGradingFeedback';
import LabReport from '../lab-grader/LabReport';

type GrxndTutorPage = {
	usageCount: number;
}

type TutorResponse = ({
	type: "lab";
	result: LabGradeReport;
} | {
	type: "essay";
	result: EssayGradeReport;
} | {
	type: "solver";
	result: SolverResponse;
}) & {
	userInput: any;
}

export default function GrxndTutorPage ({ usageCount }: GrxndTutorPage) {
	const [tutorMode, setTutorMode] = useState<"lab" | "essay" | "solve">("lab");
	const [tutorResponse, setTutorResponse] = useState<TutorResponse | null>(null);
   
	useEffect(() => {
		scrollAllToTop();
	}, [tutorResponse])

   return (
      <AppWrapper>
         <div className="box full dfb column align-center">
				{(tutorResponse !== null) ? (<>
					<div className="box full dfb column mw-1000 pd-05">
						<button className="xxxs pd-12 pdx-2 radius-20 outline-black tiny-shadow" onClick={() => setTutorResponse(null)}>
							<ArrowLeft size={17} /> Back to Grxnd Tutor
						</button>
					</div>
					<div className="box full dfb column mw-1000 pd-1">
						{/* <GrxndTutorAnimation mode={tutorMode} size={120} /> */}
						<div className="text-xxl full bold-800 accent-color-gradient-dark-text line-height-10">
							{(tutorMode == "lab") ? (<>
								Lab Report Graded
							</>) : (tutorMode == "essay") ? (<>
								Essay Grader
							</>) : (<>
								Grxnd Tutor
							</>)}
						</div>
					</div>
					<div className="box full dfb column align-center mw-1000">
						{tutorResponse.type == "lab" ? (
							<LabReport labReportGrade={tutorResponse.result} />
						) : (tutorResponse.type == "essay") ? (
							<EssayGradingFeedback essayText={tutorResponse.userInput.actualUserEssay} essayFeedback={tutorResponse.result} />
						) : (
							<GrxndTutorResult imageUrl={tutorResponse.userInput.imageUrl} result={tutorResponse.result} />
						)}
					</div>
				</>) : (<>				
					<div className="box full dfb column align-center mw-1000">
						{/* <GrxndTutorAnimation mode={tutorMode} size={120} /> */}
						<div className="text-xxl full bold-800 accent-color-gradient-dark-text text-center line-height-10">Grxnd Tutor</div>
						<div className="text-xs full text-center pd-05">
							{(tutorMode == "lab") ? (<>
								Get personalised feedback on your lab report.
							</>) : (tutorMode == "essay") ? (<>
								Get a grade and feedback on your writing.
							</>) : (<>
								Upload a question for a step-by-step solution.
							</>)}
						</div>
						<div className="box full dfb align-center justify-center wrap gap-10 pd-05 no-select">
							<div 
								className={`grxnd-tutor-choice-btn ${tutorMode == "lab" ? 'selected' : ''}`}
								onClick={() => setTutorMode("lab")}
							>
								<FlaskConical size={17} /> Lab Grader
							</div>
							<div 
								className={`grxnd-tutor-choice-btn ${tutorMode == "essay" ? 'selected' : ''}`}
								onClick={() => setTutorMode("essay")}
							>
								<BookCheck size={17} /> Essay Grader
							</div>
							<div 
								className={`grxnd-tutor-choice-btn ${tutorMode == "solve" ? 'selected' : ''}`}
								onClick={() => setTutorMode("solve")}
							>
								<Calculator size={17} /> Solve
							</div>
						</div>
					</div>
					<AnimatePresence mode='wait' initial={false}>
						<motion.div 
							key={tutorMode}
							className="box full dfb column align-center pd-2 mw-1000"
							initial={{ opacity: 0, y: 10 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -10 }}
							transition={{ duration: 0.15, ease: "easeIn" }}
						>
							<Card styles={{ ...HomePageCardStyles, maxWidth: "700px" }}>
								<div className="box full pd-05">
									{tutorMode == "essay" ? (<>
										<EssayGrader
											onEssayGraded={(essayGraded, actualUserEssay) => {
												setTutorResponse({ type: "essay", result: essayGraded, userInput: { actualUserEssay } })
											}}
										/>
									</>) : (tutorMode == "lab") ? (<>
										<LabGrader
											onLabGraded={report => {
												setTutorResponse({ type: "lab", result: report, userInput: null })
											}}
										/>
									</>) : (<>
										<Solver 
											usageCount={usageCount}
											onSolvedQuestion={(result, imageUrl) => {
												setTutorResponse({ type: "solver", result, userInput: { imageUrl } })
											}}
										/>
									</>)}
								</div>
							</Card>
						</motion.div>
					</AnimatePresence>
				</>)}

				<Spacing size={4} />
         </div>
      </AppWrapper>
   )
}