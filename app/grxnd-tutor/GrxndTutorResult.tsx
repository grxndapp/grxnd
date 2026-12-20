'use client'
import Card from "@/components/Card/Card";
import ProUpgradeCta from "@/components/ProUpgradeCta/ProUpgradeCta";
import RenderMarkdown from "@/components/RenderMarkdown/RenderMarkdown";
import Spacing from "@/components/Spacing/Spacing";
import { useModal } from "@/components/Modal/ModalContext";
import { useUser } from "@/hooks/useUser";
import { HomePageCardStyles, Image200SquareImgStyles, Image200SquareStyles } from "@/styles-extra/styles";

type GrxndTutorResultProps = {
   imageUrl?: string;
   result: SolverResponse;
}

export default function GrxndTutorResult({ imageUrl, result }: GrxndTutorResultProps) {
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

         <Spacing size={6} />
      </div>
   )
}
