'use client'
import AppWrapper from '@/components/AppWrapper/AppWrapper';
import { getDeviceType } from '@/lib/device';
import { useEffect, useState, type ChangeEvent } from 'react'



type ImageResult = {
   file: File;
   blob: Blob;
   base64: string;
   dataUrl: string;
};

export default function GrxndTutorPage () {
   const [device, setDevice] = useState<"mobile" | "desktop" | null>(null);
   
   const [image, setImage] = useState<ImageResult | null>(null);
   const [error, setError] = useState("");
   const [reading, setReading] = useState(false);

   const [question, setQuestion] = useState("");
   const [solutionExplanation, setSolutionExplanation] = useState<any | null>(null);

   useEffect(() => { setDevice(getDeviceType()) }, []);

   function handleImage(event: ChangeEvent<HTMLInputElement>) {
      const file = event.currentTarget.files?.[0];
      if (!file) return;

      // Allow the user to select the same image again.
      event.currentTarget.value = "";
      setError("");
      setImage(null);

      if (file.type && !file.type.startsWith("image/")) {
         setError("Choose an image file.");
         return;
      }

      setReading(true);
      const reader = new FileReader();

      reader.onload = () => {
         const dataUrl = reader.result;
         if (typeof dataUrl !== "string") {
            setError("Couldn’t read that image. Try again.");
            return;
         }

         setImage({
            file,
            blob: file,
            base64: dataUrl.slice(dataUrl.indexOf(",") + 1),
            dataUrl,
         });
      };

      reader.onerror = () => setError("Couldn’t read that image. Try again.");
      reader.onloadend = () => setReading(false);
      reader.readAsDataURL(file);
   }
   
   return (
      <AppWrapper>
         <div className="box full">
            <div className="text-xxl bold-800 full accent-color-gradient-dark-text">Grxnd Tutor 🎓</div>
            <div className="text-sm mb-1">Give it a question and your answer and it will give you a correct answer and an explanation based on your answer</div>

            <div className="box full">
               <div>
                  <label>
                     Take a photo or upload an image
                     <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handleImage}
                        disabled={reading}
                     />
                  </label>

                  {reading && <p role="status">Reading image…</p>}
                  {error && <p role="alert">{error}</p>}

                  {image && (
                     <img
                        src={image.dataUrl}
                        alt="Selected image preview"
                        style={{ maxWidth: "100%", maxHeight: 320 }}
                     />
                  )}
               </div>
            </div>
         </div>
      </AppWrapper>
   )
}