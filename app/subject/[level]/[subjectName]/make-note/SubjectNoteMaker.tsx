'use client'
import { NotebookPen, RotateCcw, Settings } from "lucide-react";
import { fullSubjectBreakDown, retrieveSubjectTopic } from "@/utils/subjects";
import { RefObject, useState } from "react";
import { generateUsingAi } from "@/app/actions/ai";
import { subjectNoteMakerPrompt } from "@/prompts/subjectNoteMaker";
import { useSplashScreen } from "@/components/SplashScreen/SplashScreenContext";
import { ResponseFormats } from "@/prompts/responseFormats";
import { NoteIntensity } from "@/prompts/promptExtras";
import { noteExplanationTypeIntensityOptions } from "@/utils/intensityOptions";
import { subjectCombinator } from "../clientHelper";
import { addNoteToBackpack, addNoteToFolder } from "@/app/actions/note";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { titleCase } from "@/lib/str";
import { fullSubjectNoteGenerationPrompt } from "@/prompts/deepNoteMaker";
import Spacing from "@/components/Spacing/Spacing"
import AwaitButton from "@/components/AwaitButton/AwaitButton";
import ModalSelect, { ModalCustomSelect } from "@/components/ModalSelect/ModalSelect";

type StepSection = "topic" | "detailed-create";

export default function SubjectNoteMaker ({ contentRef, subjectFullName }: { contentRef: RefObject<HTMLDivElement | null>, subjectFullName: string }) {
	const router = useRouter();
   const { openSplash, closeSplash } = useSplashScreen();
	
	const [stepSections, setStepSections] = useState<StepSection>("topic");
	const [topicSelected, setTopicSelected] = useState<string>('');
   const [detailedTopic, setDetailedTopic] = useState('');
	const [intensity, setIntensity] = useState<NoteIntensity>("high-school");
   const [noteFromAI, setNoteFromAI] = useState<any | null>(null);
	const [noteType, setNoteType] = useState<Note['noteType']>("summary");
	const [showMoreSettings, setShowMoreSettings] = useState(false);

	const fullSubjectInfo = fullSubjectBreakDown(subjectFullName);
	const subjectInfo = subjectCombinator(fullSubjectInfo.subject, fullSubjectInfo.subjectLevel);
	const topicChoices = retrieveSubjectTopic(fullSubjectInfo.subjectLevel, fullSubjectInfo.subject);

	function handleLoadingCreateNote () {
		openSplash({
			title: <>Creating Note</>,
			description: <div className="box full dfb column align-center">
				<span className="box full text-center">Creating your <b>{subjectFullName} {topicSelected}</b> note</span>
				<span className="box full text-center">Please do note close this page</span>
			</div>,
			style: "note",
			actions: []
		})
	}
	
	async function saveNoteAutomatically (noteJson: any) {
		if (subjectInfo.isDefaultSubject) {
			const subject = `${fullSubjectInfo.subjectLevel} ${fullSubjectInfo.subject}`.toLowerCase().replaceAll("-"," ").trim();
			const noteid = await addNoteToBackpack(noteJson, subject, noteType);

			if (!noteid || typeof noteid !== "string") {
				openSplash({
					title: "Error",
					description: "Couldn't create note. Please try again later.",
					style: "error",
					actions: [
						{
							appearance: "normal",
							action: () => closeSplash(),
							label: <><RotateCcw size={18} /> Try Again</>
						}
					],
				})
				return false;
			}
			return noteid;
		} else {
			const subject = { folderName: `${fullSubjectInfo.subject.trim().toLowerCase().replaceAll("-"," ")}`.trim() }
			const noteid = await addNoteToFolder(noteJson, subject.folderName, noteType);
			if (!noteid || typeof noteid !== "string") {
				openSplash({
					title: "Error",
					description: "Couldn't create note. Please try again later.",
					style: "error",
					actions: [
						{
							appearance: "normal",
							action: () => closeSplash(),
							label: <><RotateCcw size={18} /> Try Again</>
						}
					],
				})
				return false;
			}
			return noteid;
		}
	}

   const createNoteAI = async (callback: Function) => {
		if (!topicSelected) {
         toast.error("Please choose a topic")
         callback()
         return;
		}
		handleLoadingCreateNote();

		try {
			const promptParams = {
				subjectLevel: fullSubjectInfo.subjectLevel, 
				subject: fullSubjectInfo.subject, 
				subjectTopic: topicSelected, 
				detailedTopic, intensity
			}
			const data = await generateUsingAi({
				prompt: (noteType == "summary") ? subjectNoteMakerPrompt(promptParams) : fullSubjectNoteGenerationPrompt(promptParams),
				responseFormat: (noteType == "summary") ? ResponseFormats.NoteMaker : ResponseFormats.NoteMaker2
			})

			if (data.success == false) {
				openSplash({
					title: "Error",
					description: data.error,
					style: "error",
					actions: [
						{
							appearance: "normal",
							action: () => closeSplash(),
							label: <><RotateCcw size={18} /> Try Again</>
						}
					],
				})
				callback()
				return;
			}
			console.log(data.data)
			const noteJson = (noteType == "summary") ? data.data.note : data.data;
			const savedAutoNoteId = await saveNoteAutomatically(noteJson);
			if (savedAutoNoteId) {
				setNoteFromAI(noteJson);
				callback();
				closeSplash();
				router.push(`${subjectInfo.subjectPageUrl}/note/${savedAutoNoteId}`);
			}
			closeSplash();
		} catch (err) {
			openSplash({
				title: "Error",
				description: "Something happened, an error occurred!",
				style: "error",
				actions: [
					{
						appearance: "normal",
						action: () => closeSplash(),
						label: <><RotateCcw size={18} /> Try Again</>
					}
				],
			})
			callback()
			return;
		}
   }

	const noteTypes: Note['noteType'][] = ["study", "summary"]

   return (<>
      <Spacing />
      {(noteFromAI !== null) && (<>
			<div className="text-s full pd-1">Redirecting you to your note...</div>
      </>)}

      {(noteFromAI == null) && (
			<div className="box full h-full dfb column align-center">
				{(stepSections == "topic") && (<div className="box full">
					<div className="text-m bold-600 full">Choose Topic</div>
					<div className="text-xxs full grey-5 mb-2">Choose the topic from the {fullSubjectInfo.subjectLevel} {fullSubjectInfo.subject} topics</div>
					<ModalSelect
						title="Choose Topic"
						options={topicChoices!}
						onSelect={option => {
							setTopicSelected(option)
							setStepSections("detailed-create")
						}}
					/>
				</div>)}
				
				{(stepSections == "detailed-create") && (<>
					{(showMoreSettings) ? (<>
						<Spacing />
						<div className="text-sm bold-600 full">Detailed Topic (optional)</div>
						<div className="text-xs full grey-5 pd-1">Enter the exact thing you want to learn from this</div>
						<textarea 
							className="xxs pd-15 pdx-2 full radius-20"
							value={detailedTopic} onChange={e => setDetailedTopic(e.target.value)}
						/>

						<Spacing />
						<div className="box full dfb column gap-10 pd-1">
							<div className="text-sm full bold-700 accent-color-gradient-text">Choose Note Style</div>
							<ModalCustomSelect
								title="Choose Note Style"
								options={noteTypes.map(noteType => ({ option: titleCase(noteType), optionName: noteType }) )}
								onSelect={option => setNoteType(option.optionName as any)}
								defaultOption={1}
							/>
						</div>

						<Spacing />
						<div className="box full dfb column gap-10 pd-1">
							<div className="text-sm full bold-700 accent-color-gradient-text">Choose Explanation Style</div>
							<ModalCustomSelect
								title="Choose Explanation Style"
								options={noteExplanationTypeIntensityOptions.map(qs => ({ option: qs.nameLabel, optionName: qs.name }) )}
								onSelect={option => setIntensity(option.optionName as any)}
								defaultOption={2}
							/>
						</div>
						<div className="box full pd-15">
							<div className="text-xs fit visible-link accent-color dfb align-center gap-5" onClick={() => setShowMoreSettings(false)}>
								<Settings size={17} /> Hide Note Settings
							</div>
						</div>
					</>) : (<>
						<div className="box full pd-15">
							<div className="text-xs fit visible-link accent-color dfb align-center gap-5" onClick={() => setShowMoreSettings(true)}>
								<Settings size={17} /> Show Note Settings
							</div>
						</div>
					</>)}
					
					<Spacing />
					<div className="box full pd-1">
						<AwaitButton className="xxs full mw-500 pd-15 tiny-shadow accent-hover radius-20" onClick={createNoteAI}>
							<div className="box full dfb column align-center">
								<span className="text-xs full bold-600 dfb justify-center align-center gap-5"><NotebookPen size={17} /> Generate Note</span>
								<div className="text-t full bold-500" style={{ opacity: 0.8 }}>Deep dive learning</div>
							</div>
						</AwaitButton>
					</div>
					<Spacing size={2} />
				</>)}

				<Spacing size={7} />
			</div>
      )}
   </>)
}