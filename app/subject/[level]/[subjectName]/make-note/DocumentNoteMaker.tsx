'use client'
import "@/styles/note-maker.css"
import { useEffect, useState } from "react"
import { toast } from "sonner";
import { NotebookPen, RotateCcw, X } from "lucide-react";
import { generateUsingAi } from "@/app/actions/ai";
import { buildFileNotePrompt } from "@/prompts/subjectNoteMaker";
import { ResponseFormats } from "@/prompts/responseFormats";
import { useSplashScreen } from "@/components/SplashScreen/SplashScreenContext";
import { fullSubjectBreakDown, isAmongstDefaultSubjects } from "@/utils/subjects";
import { NoteIntensity } from "@/prompts/promptExtras";
import { isPastSchool } from "@/lib/studentType";
import { noteExplanationTypeIntensityOptions } from "@/utils/intensityOptions";
import { useUser } from "@/hooks/useUser";
import { uploadPresigned } from "@vercel/blob/client";
import { ModalCustomSelect } from "@/components/ModalSelect/ModalSelect";
import { addNoteToBackpack, addNoteToFolder } from "@/app/actions/note";
import { subjectCombinator } from "../clientHelper";
import { useRouter, useSearchParams } from "next/navigation";
import { lms, messageOf } from "@/lib/lms/client";
import { CustomSpinner } from "@/components/Spinner/Spinner";
import { fullFileNoteGenerationPrompt } from "@/prompts/deepNoteMaker";
import Spacing from "@/components/Spacing/Spacing";
import AwaitButton from "@/components/AwaitButton/AwaitButton";
import { titleCase } from "@/lib/str";
import { trackPlanActivity } from "@/app/actions/record-study-plan";
import { useStudyActivity } from "@/components/StudyActivity/StudyActivityContext";

type FileInfo = {
   filename: string;
   fileExtension: string;
}

export default function DocumentNoteMaker ({ subjectFullName }: { subjectFullName: string }) {
	const { user, userPersonality } = useUser();
   const { openSplash, closeSplash } = useSplashScreen();
	const { activity } = useStudyActivity();

	const router = useRouter();
   const [inputFileValue, setInputFileValue] = useState<any | null>('');
   const [isDragging, setIsDragging] = useState(false);
   const [fileInfo, setFileInfo] = useState<FileInfo | null>(null);
   const [documentFile, setDocumentFile] = useState<File | null>(null);
	// Anyone past high school starts on the uni style, until they pick another.
	const [pickedIntensity, setIntensity] = useState<NoteIntensity | null>(null);
	const intensity = pickedIntensity ?? (isPastSchool(userPersonality?.studentType) ? "uni-student" : "high-school");
	const [noteType, setNoteType] = useState<Note['noteType']>("summary");
   const [noteFromAI, setNoteFromAI] = useState<NoteMaker | null>(null);

	// A file picked from one of their uni courses. Grxnd already has it, so there's nothing to upload.
	const materialId = useSearchParams().get("material");
	const [uniFile, setUniFile] = useState<{ pathname: string; name: string } | null>(null);
	const [gettingUniFile, setGettingUniFile] = useState(!!materialId);

	useEffect(() => {
		if (!materialId) return;
		let left = false;
		lms("prepare", { materialId }).then(({ pathname, fileName, name }) => {
			if (left) return;
			setUniFile({ pathname, name: fileName });
			setFileInfo({ filename: name, fileExtension: fileName.split(".").pop()!.toUpperCase() });
		}).catch(error => { if (!left) toast.error(messageOf(error)); })
		.finally(() => { if (!left) setGettingUniFile(false); });
		return () => { left = true; };
	}, [materialId]);

	const fullSubjectInfo = fullSubjectBreakDown(subjectFullName);
	const subjectInfo = subjectCombinator(fullSubjectInfo.subject, fullSubjectInfo.subjectLevel);

   const onFileUpload = async (e: any) => {
      const file = e.target.files[0];
      if (!file) {
         toast.error("No file found"); return;
      }

      // const acceptableExtensions = ['pdf','txt', 'docx', 'pptx'];
      const acceptableExtensions = ['pdf'];
      const extension = file.name.split(".").pop().toLowerCase();
      if (!acceptableExtensions.includes(extension)) {
         // toast.error("File must be a PDF, TXT, DOCX or PPTX file"); return;
         toast.error("File must be a PDF file"); return;
      }

      setInputFileValue(e.target.value);
      setDocumentFile(file);
      setUniFile(null);
      setFileInfo({ filename: file.name.split(`.${extension}`)[0], fileExtension: extension.toUpperCase() });
   }

   const attachNewDocument = () => {
      setInputFileValue('');
      setFileInfo(null);
      setUniFile(null);
   }

   const handleDrop = (e: any) => {
      e.preventDefault();
      setIsDragging(false);
      onFileUpload({ target: { files: e.dataTransfer.files } });
   };

	function handleLoadingCreateNote () {
		openSplash({
			title: <>Creating Note</>,
			description: <div className="box full dfb column align-center">
				<span className="box full text-center">Creating your note from <b>{fileInfo?.filename}</b></span>
				<span className="box full text-center">Please do note close this page</span>
			</div>,
			style: "note",
			actions: []
		})
	}
	
	async function updateStudySessionNotes (noteid: string) {
		if (!activity) return;
		await trackPlanActivity({
			planId: activity?.planTask?.planId,
			subjectInformation: activity.subjectInformation,
			sourceId: noteid,
			type: "notes",
			resourceId: noteid,
			day: activity.planTask?.studyDay!,
			event: { kind: "finish", score: null },
		});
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
      if (!user) {
         toast.error("No user found")
         callback()
         return;
      }
      if (!documentFile && !uniFile) {
         toast.error("Please choose a file")
         callback()
         return;
      }
		handleLoadingCreateNote();

		try {
			let uploadedFile = uniFile;
			if (!uploadedFile && documentFile) {
				const extension = documentFile.name.match(/\.[^.]+$/)?.[0] ?? "";
				const blobName = `uploaded_file_doc_${Date.now()}_${user.userid}${extension}`;
				const blob = await uploadPresigned(`grxnd-uploads/${user.email}/${blobName}`, documentFile, {
					access: "private",
					handleUploadUrl: "/api/file/upload"
				});
				uploadedFile = {
					pathname: blob.pathname,
					name: documentFile.name
				};
			}
			if (!uploadedFile) {
				toast.error("Failed to upload your file");
				setInputFileValue('');
				callback()
				return;
			}

			const promptParams = { fileName: fileInfo?.filename, intensity };
			const data = await generateUsingAi({
				prompt: (noteType == "summary") ? buildFileNotePrompt(promptParams) : fullFileNoteGenerationPrompt(promptParams),
				responseFormat: (noteType == "summary") ? ResponseFormats.NoteMaker : ResponseFormats.NoteMaker2,
				customModel: (noteType == "summary") ? undefined : "openai/gpt-6.1-terra",
				file: uploadedFile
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
			console.log(data.data);
			const noteJson = (noteType == "summary") ? data.data.note : data.data;
			const savedAutoNoteId = await saveNoteAutomatically(noteJson);
			if (savedAutoNoteId) {
				setNoteFromAI(noteJson);
				callback();
				closeSplash();
				router.push(`${subjectInfo.subjectPageUrl}/note/${savedAutoNoteId}`);
			}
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
      {noteFromAI !== null ? (<>
			<div className="text-s full pd-1">Redirecting you to your note...</div>
      </>) : gettingUniFile ? (
			<div className="box full dfb align-center justify-center gap-10 pd-5" role="status">
				<CustomSpinner size={20} color="var(--accent-color)" />
				<div className="text-xs fit">Getting your file</div>
			</div>
      ) : (fileInfo == null) ? (<>
         <div className="box full pd-05">
				<Spacing />
            <div className="text-m bold-600 full">Upload Document</div>
            <div className="text-xxs full grey-5">Upload the document you want to learn more about</div>
            <div 
					className="box full pd-2 dfb column gap-10"
					onDragOver={(e) => {
						e.preventDefault();
						setIsDragging(true);
					}}
					onDragLeave={() => setIsDragging(false)}
					onDrop={handleDrop}
					
				>
               <label htmlFor="drag-and-drop-file-input">
                  <div className={`drag-and-drop-media-upload-area ${isDragging && 'dragging'}`}>
							<div className="box full dfb column align-center">
                     	<div className="text-m full text-center bold-500 accent-color-gradient-text">Drag and Drop / Click to Upload</div>
                     	<div className="text-xs full text-center">Attach a PDF file</div>
							</div>
                  </div>
                  <input 
                     type="file" name="file" id="drag-and-drop-file-input" value={inputFileValue}
                     onChange={onFileUpload}
                     // accept=".pdf,.txt,.docx,.pptx"
                     accept=".pdf"
                  />
               </label>
            </div>
         </div>
      </>) : (<>
			<Spacing />
         <div className="text-xs full text-left pd-05 mb-1">
            {uniFile ? "Your file is ready." : "Your document has been uploaded."}
         </div>
         <div className="document-upload-status">
            <div className="file-info">
               <div className="file-name">{fileInfo?.filename}</div>
               <div className="file-extension">{fileInfo?.fileExtension}</div>
            </div>
            <div className="close-btn">
               <button onClick={attachNewDocument}><X size={17} /></button>
            </div>
         </div>
			<div className="box full dfb column gap-10 pd-2">
				<div className="text-sm full bold-700 accent-color-gradient-text">Choose Note Style</div>
				<ModalCustomSelect
					title="Choose Note Style"
					options={noteTypes.map(noteType => ({ option: titleCase(noteType), optionName: noteType }) )}
					onSelect={option => setNoteType(option.optionName as any)}
					defaultOption={1}
				/>
			</div>
			<div className="box full pd-2">
				<div className="text-sm full bold-700 accent-color-gradient-text pd-1">Choose Explanation Style</div>
				{/* Starts again when their student type arrives, so it opens on the right style. */}
				<ModalCustomSelect
					key={userPersonality?.studentType}
					title="Choose Explanation Style"
					options={noteExplanationTypeIntensityOptions.map(qs => ({ option: qs.nameLabel, optionName: qs.name }) )}
					onSelect={option => setIntensity(option.optionName as any)}
					defaultOption={noteExplanationTypeIntensityOptions.findIndex(style => style.name === intensity)}
				/>
			</div>
			<div className="box full dfb justify-start pd-1">
				<AwaitButton className="xxs full pd-14 tiny-shadow mw-400 accent-hover radius-20" onClick={createNoteAI}>
					<NotebookPen size={17} /> Generate Note
				</AwaitButton>
			</div>
      </>)}
   </>)
}