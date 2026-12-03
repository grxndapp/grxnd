'use client'
import Card from "@/components/Card/Card";
import ProUpgradeCta from "@/components/ProUpgradeCta/ProUpgradeCta";
import RenderMarkdown from "@/components/RenderMarkdown/RenderMarkdown";
import Spacing from "@/components/Spacing/Spacing";
import { useModal } from "@/components/Modal/ModalContext";
import { useUser } from "@/hooks/useUser";
import { HomePageCardStyles, Image200SquareImgStyles, Image200SquareStyles } from "@/styles-extra/styles";
import { Camera } from "lucide-react";

type GrxndTutorResultProps = {
   imageUrl?: string;
   result: TutorResponse;
   handleTakeAnother: () => void;
}

export default function GrxndTutorResult({ imageUrl, result, handleTakeAnother }: GrxndTutorResultProps) {
   const { user } = useUser();
   const { showModal } = useModal();
   const TutorCardStyles = {
      ...HomePageCardStyles,
      maxWidth: "unset"
   }

   function handleShowUpgradeModal () {
      showModal({
         content: <div className="box full pd-1 pdx-1"><ProUpgradeCta /></div>,
      })
   }

   return (
      <div className="box full pd-1">
         <Card styles={TutorCardStyles}>
            <div className="text-s full bold-600 accent-color-gradient-dark-text">Image</div>
            <div className="box full pd-05">
               <div style={Image200SquareStyles}>
                  <img src={imageUrl} style={Image200SquareImgStyles} />
               </div>
            </div>
         </Card>

         <Spacing />
         <Card styles={TutorCardStyles}>
            <div className="text-s full bold-600 accent-color-gradient-dark-text">Question</div>
            <div className="text-s full pd-05">
               <RenderMarkdown content={result.question} />
            </div>
         </Card>

         <Spacing />
         <Card styles={TutorCardStyles}>
            <div className="text-s full bold-600 accent-color-gradient-dark-text">Solution</div>
            <div className="box full dfb column gap-5 pd-05">
               {result.answer.map((answerLine, index) => (
                  <div key={index} className="text-s full">
                     <RenderMarkdown content={answerLine} />
                  </div>
               ))}
            </div>
         </Card>

         <Spacing />
         <Card styles={TutorCardStyles}>
            <div className="text-s full bold-600 accent-color-gradient-dark-text">Another Question</div>
            <div className="text-s full pd-05">Let's do another question!</div>
            <div className="text-s full pd-05">What else don't you understand? Take a photo 📷</div>
            <div className="box full pd-05">
               {user?.is_subscribed ? (
                  <button className="xxs pd-14 pdx-3 full mw-300 accent-hover radius-20" onClick={handleTakeAnother}>
                     <Camera size={18} /> Take Photo
                  </button>
               ) : (
                  <button className="xxs pd-14 pdx-3 full mw-300 accent-hover radius-20" onClick={handleShowUpgradeModal}>
                     <Camera size={18} /> Take Photo
                  </button>
               )}
            </div>
         </Card>

         <Spacing size={6} />
      </div>
   )
}
