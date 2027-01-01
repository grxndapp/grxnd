'use client'
import "@/styles/note-maker.css"
import { useSplashScreen } from "@/components/SplashScreen/SplashScreenContext";
import { useUser } from "@/hooks/useUser";
import { uploadPresigned } from "@vercel/blob/client";
import { useState } from "react";
import { toast } from "sonner";
import { generateUsingAi } from "../actions/ai";
import { saveTutorWork } from "../actions/tutor";
import { gradeLabReportPrompt } from "@/prompts/aiLabReportGrader";
import { ResponseFormats } from "@/prompts/responseFormats";
import { FlaskConical, RotateCcw, X } from "lucide-react";
import AwaitButton from "@/components/AwaitButton/AwaitButton";

type FileInfo = {
   filename: string;
   fileExtension: string;
}

type LabGraderProps = {
   onLabGraded: (report: LabGradeReport) => void;
}

export default function LabGrader ({ onLabGraded }: LabGraderProps) {
   const { user } = useUser();
   const { openSplash, closeSplash } = useSplashScreen();

   const [isDragging, setIsDragging] = useState(false);
   const [inputFileValue, setInputFileValue] = useState<any | null>('');
   const [fileInfo, setFileInfo] = useState<FileInfo | null>(null);
   const [documentFile, setDocumentFile] = useState<File | null>(null);

   const [labReportQuestion, setLabReportQuestion] = useState("");

   const onFileUpload = async (e: any) => {
      const file = e.target.files[0];
      if (!file) {
         toast.error("No file found"); return;
      }

      // const acceptableExtensions = ['pdf'];
      const acceptableExtensions = ['pdf','txt', 'docx', 'pptx'];
      const extension = file.name.split(".").pop().toLowerCase();
      if (!acceptableExtensions.includes(extension)) {
         // toast.error("File must be a PDF, TXT, DOCX or PPTX file"); return;
         toast.error("File must be a PDF, TXT, DOCX or PPTX file"); return;
      }

      setInputFileValue(e.target.value);
      setDocumentFile(file);
      setFileInfo({ filename: file.name.split(`.${extension}`)[0], fileExtension: extension.toUpperCase() });
   }

   const attachNewDocument = () => {
      setInputFileValue('');
      setFileInfo(null);
   }

   const handleDrop = (e: any) => {
      e.preventDefault();
      setIsDragging(false);
      onFileUpload({ target: { files: e.dataTransfer.files } });
   };

   function handleLoadingCreateLabGrade () {
		openSplash({
			title: <>Grading Lab Report</>,
			description: <>{user?.name}, your lab report is being graded...</>,
			style: "chemistry",
			actions: []
		})
   }

   async function handleCreateLabGradingReport (callback: Function) {
      if (!user) {
         toast.error("User not found. Please try again")
         callback();
         return;
      }
      if (labReportQuestion.trim() == "") {
         toast.error("Please enter a lab report question")
         callback();
         return;
      }
      if (!documentFile) {
         toast.error("Please choose your lab report file")
         callback()
         return;
      }
		handleLoadingCreateLabGrade();

		try {
			let uploadedFile;
			if (documentFile) {
				const blob = await uploadPresigned(`grxnd-uploads/${user?.email}/${documentFile.name}`, documentFile, {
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
			const data = await generateUsingAi({
				prompt: gradeLabReportPrompt({ question: labReportQuestion }),
				responseFormat: ResponseFormats.LabGrader,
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
			// It can still be read now if it couldn't be kept.
			await saveTutorWork({ kind: "lab", title: labReportQuestion, result: data.data.lab_report_grade }).catch(() => {});
         onLabGraded(data.data.lab_report_grade);
			callback()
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
   
   return (
      <div className="box full dfb column gap-20">
         <div className="box full dfb column gap-5">
            <div className="text-xs full bold-600 accent-color">Lab Question</div>
            <textarea 
               className="xs pd-15 pdx-2 full h-15 radius-20"
               placeholder="Enter Lab Report Question"
               onChange={(e) => setLabReportQuestion(e.target.value)}
               value={labReportQuestion}
            />
         </div>
         <div className="box full dfb column gap-5">
            <div className="text-xs full bold-600 accent-color">Lab Report</div>
            {(fileInfo == null) ? (<>
               <div 
                  className="box full pd-05 dfb column gap-10"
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
                           <div className="text-xs full text-center">Attach a PDF, TXT, DOCX or PPTX file</div>
                        </div>
                     </div>
                     <input 
                        type="file" name="file" id="drag-and-drop-file-input" value={inputFileValue}
                        onChange={onFileUpload}
                        // accept=".pdf"
                        accept=".pdf,.txt,.docx,.pptx"
                     />
                  </label>
               </div>
            </>) : (<>
               <div className="text-xs full text-center pd-05 mb-1">Your document has been uploaded.</div>
               <div className="document-upload-status">
                  <div className="file-info">
                     <div className="file-name">{fileInfo?.filename}</div>
                     <div className="file-extension">{fileInfo?.fileExtension}</div>
                  </div>
                  <div className="close-btn">
                     <button onClick={attachNewDocument}><X size={17} /></button>
                  </div>
               </div>
            </>)}
         </div>
         <div className="box full">
            <AwaitButton className="xxs pd-14 full radius-20 accent-hover" onClick={handleCreateLabGradingReport}>
               <FlaskConical size={17} /> Grade Lab Report
            </AwaitButton>
         </div>
      </div>
   )
}
