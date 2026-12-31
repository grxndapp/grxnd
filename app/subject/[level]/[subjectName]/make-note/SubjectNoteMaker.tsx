'use client'
import { Edit2, NotebookPen, RotateCcw, Settings } from "lucide-react";
import { fullSubjectBreakDown, retrieveSubjectTopic } from "@/utils/subjects";
import { useEffect, useState } from "react";
import { generateUsingAi } from "@/app/actions/ai";
import { subjectNoteMakerPrompt } from "@/prompts/subjectNoteMaker";
import { useSplashScreen } from "@/components/SplashScreen/SplashScreenContext";
import { ResponseFormats } from "@/prompts/responseFormats";
import { NoteIntensity } from "@/prompts/promptExtras";
import { isPastSchool } from "@/lib/studentType";
import { useUser } from "@/hooks/useUser";
import { noteExplanationTypeIntensityOptions } from "@/utils/intensityOptions";
import { subjectCombinator } from "../clientHelper";
import { addNoteToBackpack, addNoteToFolder } from "@/app/actions/note";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { titleCase } from "@/lib/str";
import { useStudyActivity } from "@/components/StudyActivity/StudyActivityContext";
import { fullSubjectNoteGenerationPrompt } from "@/prompts/deepNoteMaker";
import { HomePageCardStyles } from "@/styles-extra/styles";
import { NotesIllustration } from "@/components/StudyMethodIcons/StudyMethodIcons";
import { topicSourceId, usePlanTask } from "@/components/StudyActivity/usePlanTask";
import Spacing from "@/components/Spacing/Spacing"
import AwaitButton from "@/components/AwaitButton/AwaitButton";
import ModalSelect, { ModalCustomSelect } from "@/components/ModalSelect/ModalSelect";
import Card from "@/components/Card/Card";

type StepSection = "topic" | "detailed-create";

export default function SubjectNoteMaker ({ subjectFullName }: { subjectFullName: string }) {
	const router = useRouter();
   const { openSplash, closeSplash } = useSplashScreen();

	const fullSubjectInfo = fullSubjectBreakDown(subjectFullName);
	const subjectInfo = subjectCombinator(fullSubjectInfo.subject, fullSubjectInfo.subjectLevel);
	const topicChoices = retrieveSubjectTopic(fullSubjectInfo.subjectLevel, fullSubjectInfo.subject);

   const { activity } = useStudyActivity();
	const { settings, track } = usePlanTask("notes", subjectInfo.subjectFullName);
   const presetTopic = (
      activity?.type === "notes" && 
      activity.subjectInformation == subjectInfo.subjectFullName &&
      activity.topic
   )
	
	const [stepSections, setStepSections] = useState<StepSection>("topic");
	const [topicSelected, setTopicSelected] = useState<string>(presetTopic ? activity.topic : '');
	const { userPersonality } = useUser();
	// Anyone past high school starts on the uni style, until they pick another.
	const [pickedIntensity, setIntensity] = useState<NoteIntensity | null>(null);
	const intensity = pickedIntensity ?? (settings?.simple ? "toddler" : isPastSchool(userPersonality?.studentType) ? "uni-student" : "high-school");
   const [noteFromAI, setNoteFromAI] = useState<any | null>(null);
	const [noteType, setNoteType] = useState<Note['noteType']>("summary");
	const [showMoreSettings, setShowMoreSettings] = useState(false);

	useEffect(() => {
		if (activity) {
			const presetTopic = (
				activity?.type === "notes" && 
				activity.subjectInformation == subjectInfo.subjectFullName &&
				activity.topic
			)
			if (presetTopic) {
				setStepSections("detailed-create")
			}
		}
	}, [activity])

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
		
	// Making the note starts the task. It's done once they say they've read it, on the note's page.
	async function updateStudySessionNotes (noteid: string) {
		if (!activity) return;
		await track({
			sourceId: topicSourceId(subjectInfo.subjectFullName, topicSelected), resourceId: noteid, event: { kind: "start" },
		});
	}
	
	async function saveNoteAutomatically (noteJson: any) {
		// add the default topic names to the notes title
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
			await updateStudySessionNotes(noteid);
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
			await updateStudySessionNotes(noteid);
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
				intensity
			}
			const data = await generateUsingAi({
				prompt: (noteType == "summary") ? subjectNoteMakerPrompt(promptParams) : fullSubjectNoteGenerationPrompt(promptParams),
				responseFormat: (noteType == "summary") ? ResponseFormats.NoteMaker : ResponseFormats.NoteMaker2,
				customModel: (noteType == "summary") ? undefined : "z-ai/glm-5.3-flash"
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
			const noteJson = (noteType == "summary") ? data.data.note : data.data;
			
			// add the selected as the title of the note
			const formattedNoteJson = { ...noteJson, title: topicSelected ?? noteJson.title }
			const savedAutoNoteId = await saveNoteAutomatically(formattedNoteJson);
			
			if (savedAutoNoteId) {
				setNoteFromAI(formattedNoteJson);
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
						styles={{ maxWidth: "600px" }}
						defaultOption={topicSelected ? topicChoices?.indexOf(topicSelected) : undefined}
					/>
				</div>)}
				
				{(stepSections == "detailed-create") && (<>
					<div className="box full pd-2 dfb column gap-15 align-center">
						<Card styles={{ ...HomePageCardStyles, maxWidth: "600px", cursor: "pointer" }}>
							<div className="box full dfb align-center gap-10">
								<div className="box fit h-full pd-05 dfb align-center justify-center">
									<NotesIllustration size={50} />
								</div>
								<div className="box full dfb column">
									<div className="text-xs full bold-600 break-word">{topicSelected}</div>
									<div 
										className="text-xxs dfb align-center break-word gap-5 accent-color bold-600 full visible-link"
										onClick={() => {
											setTopicSelected("")
											setStepSections("topic")
										}}
									>
										<Edit2 size={17} /> Change Topic
									</div>
								</div>
							</div>
						</Card>
					</div>
					
					{(showMoreSettings) ? (<>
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
								key={userPersonality?.studentType}
								defaultOption={noteExplanationTypeIntensityOptions.findIndex(style => style.name === intensity)}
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
					
					<div className="box full pd-1 mt-1">
						<AwaitButton className="xs full pd-15 tiny-shadow accent-hover radius-20" onClick={createNoteAI}>
							<NotebookPen size={17} /> Generate Note
						</AwaitButton>
					</div>
					<Spacing size={2} />
				</>)}

				<Spacing size={6} />
			</div>
      )}
   </>)
}