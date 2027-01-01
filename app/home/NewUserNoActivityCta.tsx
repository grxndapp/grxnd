'use client'
import Card from "@/components/Card/Card";
import { useRouter } from "next/navigation";
import { WavingCharacterLoader } from "@/components/SubjectLoaders/SubjectLoaders";
import { useUser } from "@/hooks/useUser"
import { SHOW_CONNECT_UNI } from "@/lib/lms/show";
import { moduleOf } from "@/lib/studentType";
import { HomePageCardStyles } from "@/styles-extra/styles";
import { GraduationCap, Home, Plus, Upload } from "lucide-react";

export default function NewUserNoActivityCta ({ homeBtn }: { homeBtn?: boolean }) {
   const { authentication, userPersonality } = useUser();
   const router = useRouter();
   const module = moduleOf(userPersonality);

   if (authentication == "loading" || authentication == "unloaded") return null;

   return (<>
      {userPersonality?.studentType == "school" ? (
         <Card styles={HomePageCardStyles}>
            <div className="box full pd-1">
               <WavingCharacterLoader size={100} />
            </div>
            <div className="text-m bold-600 full">Let's get you started 👋</div>
            <div className="text-s pd-05 mb-1">Choose a topic from a subject and start revising with study notes, quizzes or flashcards.</div>
            <div className="box full dfb column gap-10 align-center pd-1">
               <button 
                  className="xs pd-15 full radius-20 accent-hover"
                  onClick={() => router.push(`/note-maker${userPersonality?.studentType == "school" ? "" : "?custom-subject=1"}`)}
               >
                  <Plus size={18} /> Make Note
               </button>
               {homeBtn && (
                  <button className="xs pd-15 full radius-20 outline-black tiny-shadow" onClick={() => router.push("/home")}>
                     <Home size={18} /> Go to Home
                  </button>
               )}
            </div>
         </Card>
      ) : (
         <Card styles={HomePageCardStyles}>
            <div className="box full pd-1">
               <WavingCharacterLoader size={100} />
            </div>
            <div className="text-m bold-600 full">Let's get you started 👋</div>
            <div className="text-s pd-05 mb-1">{module
               ? `Upload your first ${module} PDF and we'll turn it into study notes, quizzes or flashcards.`
               : "Upload a lecture document and we'll turn it into study notes, quizzes or flashcards."
            }</div>
            <div className="box full dfb column gap-10 align-center pd-1">
               <button 
                  className="xs pd-15 full radius-20 accent-hover"
                  onClick={() => router.push(`/note-maker?custom-subject=1${module ? `&name=${encodeURIComponent(module)}` : ""}`)}
               >
                  <Upload size={18} /> Upload
               </button>
               {SHOW_CONNECT_UNI && (
                  <button className="xs pd-15 full radius-20 outline-black tiny-shadow" onClick={() => router.push("/connect")}>
                     <GraduationCap size={18} /> Connect my uni
                  </button>
               )}
               {homeBtn && (
                  <button className="xs pd-15 full radius-20 outline-black tiny-shadow" onClick={() => router.push("/home")}>
                     <Home size={18} /> Go to Home
                  </button>
               )}
            </div>
         </Card>
      )}
   </>)
}
