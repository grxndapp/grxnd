'use client'
import AwaitButton from "@/components/AwaitButton/AwaitButton";
import ProUpgradeCta from "@/components/ProUpgradeCta/ProUpgradeCta";
import CameraPreview from "@/components/CameraPreview/CameraPreview"
import { useModal } from "@/components/Modal/ModalContext";
import { useSplashScreen } from "@/components/SplashScreen/SplashScreenContext";
import { useUser } from "@/hooks/useUser";
import { uploadPresigned } from "@vercel/blob/client";
import { Calculator, RotateCcw, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { generateUsingAi } from "../actions/ai";
import { grxndTutorPrompt } from "@/prompts/grxndTutor";
import { ResponseFormats } from "@/prompts/responseFormats";
import { getDeviceType } from "@/lib/device";
import { addTutorUsage } from "../actions/tutor";
import { useImagePaste } from "@/utils/useImagePaste";

type FileInfo = {
   filename: string;
   fileExtension: string;
}

type ImageResult = {
   file: File;
   blob: Blob;
   base64: string;
   dataUrl: string;
};

type SolverProps = {
	userTutorUsage: TutorUsage[];
   onSolvedQuestion: (result: SolverResponse, imageUrl: string) => void;
}

export async function getImageResult(file: File): Promise<ImageResult> {
   if (!file.type.startsWith("image/")) {
      throw new Error("Invalid image file.");
   }

   return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
         const dataUrl = reader.result as string;
         const base64 = dataUrl.split(",")[1];

         resolve({
            file,
            blob: file,
            base64,
            dataUrl,
         });
      };

      reader.onerror = () => {
         reject(new Error("Failed to read image."));
      };

      reader.readAsDataURL(file);
   });
}

export default function Solver({ userTutorUsage, onSolvedQuestion }: SolverProps) {
   const { user } = useUser();
   const { openSplash, closeSplash } = useSplashScreen();
   const { showModal } = useModal();

   const [isDragging, setIsDragging] = useState(false);
   const [inputFileValue, setInputFileValue] = useState<any | null>('');

   const [device, setDevice] = useState<"mobile" | "desktop" | null>(null);
   const [photo, setPhoto] = useState<ImageResult | null>(null);
   
   useEffect(() => { setDevice(getDeviceType()) }, []);

   useImagePaste(async file => {
      const res = await getImageResult(file);
      setPhoto(res)
   }, !photo)

   const onFileUpload = async (e: any) => {
      const file = e.target.files[0];
      if (!file) {
         toast.error("No file found"); return;
      }

      const acceptableExtensions = ['png','jpeg', 'jpg'];
      const extension = file.name.split(".").pop().toLowerCase();
      if (!acceptableExtensions.includes(extension)) {
         toast.error("File must be a PNG, JPEG or JPG file"); return;
      }

      const res = await getImageResult(file);
      setInputFileValue(e.target.value);
      setPhoto(res);
   }

   const attachNewImage = () => {
      setInputFileValue('');
      setPhoto(null);
   }

   const handleDrop = (e: any) => {
      e.preventDefault();
      setIsDragging(false);
      onFileUpload({ target: { files: e.dataTransfer.files } });
   };
      
   function handleShowUpgradeModal () {
      showModal({
         content: <div className="box full pd-1 pdx-1"><ProUpgradeCta /></div>,
      })
   }

   function handleLoadingGrxndTutor () {
      openSplash({
         title: <>Cooking Answers</>,
         description: <>{user?.name}, I'm working on your current problem...</>,
         style: "grxnd-tutor",
         actions: []
      })
   }

   async function handleAnsweringQuestionTutor (callback: Function) {
      if (!user) {
         toast.error("User not found. Please try again")
         callback();
         return;
      }
      if (!photo) {
         toast.error("Please take a photo of the question")
         callback();
         return;
      }
      handleLoadingGrxndTutor();

      try {
         let uploadedFile;
         if (photo.file) {
            const blob = await uploadPresigned(`grxnd-uploads/${user?.email}/${photo.file.name}`, photo.file, {
               access: "public",
               handleUploadUrl: "/api/file/upload?access=public",
               contentType: photo.file.type
            });
            console.log(blob)
            uploadedFile = {
               pathname: blob.pathname,
               url: blob.url,
               name: photo.file.name
            };
         }
         if (!uploadedFile) {
            toast.error("Failed to upload your file");
            callback()
            return;
         }
         const data = await generateUsingAi({
            prompt: grxndTutorPrompt(),
            responseFormat: ResponseFormats.GrxndTutor,
            imageUrl: uploadedFile.url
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
         
         await handleCreateTutorUsage(data.data, uploadedFile.url);
         onSolvedQuestion(data.data, uploadedFile.url);

         callback();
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

   async function handleCreateTutorUsage (tutorUsage: any, imageUrl: string) {
      await addTutorUsage(tutorUsage, imageUrl);
   }
   
   return (
      <div className="box full dfb column gap-20">
         <div className="box full dfb column gap-5">
            <div className="text-xs full bold-600 accent-color">Take or Upload Photo</div>
            <div className="text-xs">Take or upload a photo of the question and I will answer it.</div>
         </div>
         <div className="box full dfb column align-start justify-start">
            <div className="box full">
               <div className={`box full dfb ${device == "desktop" ? "" : "justify-center"}`}>
                  {device == "desktop" ? (<>
                     {photo !== null ? (
                        <div className="solver-image-preview">
                           <div className="close" onClick={attachNewImage}><X size={20} /></div>
                           <img src={photo.dataUrl} alt="uploaded image" />
                        </div>
                     ) : (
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
                                    <div className="text-xs full text-center">Attach a PNG or JPG file</div>
                                    <div className="text-xs full text-center">You can also paste an image</div>
                                 </div>
                              </div>
                              <input 
                                 type="file" name="file" id="drag-and-drop-file-input" value={inputFileValue}
                                 onChange={onFileUpload}
                                 accept=".png,.jpeg,.jpg"
                              />
                           </label>
                        </div>

                     )}
                  </>) : (
                     <CameraPreview onSetPhoto={questionPhoto => setPhoto(questionPhoto)}/>
                  )}
               </div>
               {(photo !== null) && (
                  <div className={`box full pd-1 dfb ${device == "desktop" ? "" : "justify-center"}`}>
                     {user?.is_subscribed ? (
                        <AwaitButton className="xs pd-14 full accent-hover radius-20" onClick={handleAnsweringQuestionTutor}>
                           <Calculator size={17} /> Get Answer
                        </AwaitButton>
                     ) : (<>
                        {userTutorUsage.length > 0 ? (
                           <button className="xs pd-14 full accent-hover radius-20" onClick={handleShowUpgradeModal}>
                              <Calculator size={17} /> Get Answer
                           </button>
                        ) : (
                           <AwaitButton className="xs pd-14 full accent-hover radius-20" onClick={handleAnsweringQuestionTutor}>
                              <Calculator size={17} /> Get Answer
                           </AwaitButton>
                        )}
                     </>)}
                  </div>
               )}
               <div className="text-xxs pd-05 full text-center">Please upload/take a clear photo as AI can make mistakes</div>
            </div>
         </div>
      </div>
   )
}
