"use client";
import "./CameraPreview.css"
import { useEffect, useRef, useState } from "react";

type ImageResult = {
   file: File;
   blob: Blob;
   base64: string;
   dataUrl: string;
};

export default function CameraPreview ({ onSetPhoto }: { onSetPhoto: (img: ImageResult | null) => void }) {
   const videoRef = useRef<HTMLVideoElement>(null);
   const [status, setStatus] = useState("Requesting camera access…");
   const [photo, setPhoto] = useState<{
      file: File;
      blob: Blob;
      base64: string;
      dataUrl: string;
   } | null>(null);

   const [cameraReady, setCameraReady] = useState(false);
   const [capturing, setCapturing] = useState(false);
   const [captureError, setCaptureError] = useState("");

   async function takePhoto() {
      const video = videoRef.current;
      if (!video || !video.videoWidth || !video.videoHeight || capturing) return;

      setCapturing(true);
      setCaptureError("");

      try {
         const canvas = document.createElement("canvas");
         canvas.width = video.videoWidth;
         canvas.height = video.videoHeight;

         const context = canvas.getContext("2d");
         if (!context) throw new Error("Canvas unavailable");

         // Capture the frame the user sees when they tap the button.
         context.drawImage(video, 0, 0, canvas.width, canvas.height);

         const blob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob(
               (result) => result ? resolve(result) : reject(new Error("Capture failed")),
               "image/png", 0.92
            );
         });

         const file = new File([blob], `grxnd-photo-${Date.now()}.png`, { type: blob.type })
         const dataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(blob);
         });

         setPhoto({
            file,
            blob,
            dataUrl,
            base64: dataUrl.slice(dataUrl.indexOf(",") + 1),
         });
         onSetPhoto({
            file,
            blob,
            dataUrl,
            base64: dataUrl.slice(dataUrl.indexOf(",") + 1),
         })
      } catch {
         setCaptureError("Couldn't take the photo. Try again.");
      } finally {
         setCapturing(false);
      }
   }

   useEffect(() => {
      const video = videoRef.current;
      if (!video) return;

      let closed = false;
      let stream: MediaStream | undefined;

      async function startCamera(video: HTMLVideoElement) {
         if (!navigator.mediaDevices?.getUserMedia) {
            setStatus("Camera access is unavailable. Open this page over HTTPS.");
            return;
         }

         try {
            stream = await navigator.mediaDevices.getUserMedia({
               video: { 
                  facingMode: { ideal: "environment" },
                  aspectRatio: 9/16,
                  frameRate: 60,
                  width: 900,
                  height: 900,
               },
               audio: false,
            });

            // The user may close the camera while the permission prompt is open.
            if (closed) {
               stream.getTracks().forEach((track) => track.stop());
               return;
            }

            video.srcObject = stream;
         } catch (error) {
            if (closed) return;
            if (error instanceof DOMException && error.name === "NotAllowedError") {
               setStatus("Camera access is blocked. Allow it in your site settings.");
            } else if (error instanceof DOMException && error.name === "NotFoundError") {
               setStatus("No camera was found on this device.");
            } else {
               setStatus("Couldn't start the camera. Check whether it's in use.");
            }
         }
      }

      void startCamera(video);

      return () => {
         closed = true;
         stream?.getTracks().forEach((track) => track.stop());
         video.srcObject = null;
      };
   }, []);

   useEffect(() => {
      onSetPhoto(photo)
   }, [photo])

   return (
      <div>
         <div className="camera-preview">
            <video
               ref={videoRef}
               autoPlay
               muted
               playsInline
               aria-label="Live camera preview"
               style={{ display: photo ? "none" : "block" }}
               onPlaying={() => {
                  setStatus("");
                  setCameraReady(true);
               }}
            />

            {photo && (<>
               <img
                  src={photo.dataUrl}
                  alt="Captured photo"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
               />

               <div className="retake-photo" onClick={() => setPhoto(null)}>Retake Photo</div>
            </>)}

            {status && <p role="status">{status}</p>}
         </div>

         
         {(!photo) && (<div className="box full pd-1">
            <button
               className="xs pd-13 pdx-2 radius-20 full accent-hover"
               onClick={takePhoto}
               disabled={!cameraReady || capturing}
            >{capturing ? "Capturing…" : "Take photo"}</button>
         </div>)}

         {captureError && <p role="alert">{captureError}</p>}
      </div>
   );
}