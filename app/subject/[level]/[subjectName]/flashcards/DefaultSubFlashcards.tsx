'use client'
import { useSplashScreen } from "@/components/SplashScreen/SplashScreenContext";
import { titleCase } from "@/lib/str";
import { useState } from "react";
import { subjectCombinator } from "../clientHelper";
import { PlayingCardsFan, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { generateUsingAi } from "@/app/actions/ai";
import { ResponseFormats } from "@/prompts/responseFormats";
import { subjectIcon } from "@/utils/subjects";
import { flashcardSubjectMakerPrompt } from "@/prompts/aiFlashcardsMaker";
import { createFlashcard } from "@/app/actions/flashcards";
import { useStudyActivity } from "@/components/StudyActivity/StudyActivityContext";
import { trackPlanActivity } from "@/app/actions/record-study-plan";
import { getToday } from "@/utils/date";
import AppWrapper from "@/components/AppWrapper/AppWrapper";
import ModalSelect from "@/components/ModalSelect/ModalSelect";
import AwaitButton from "@/components/AwaitButton/AwaitButton";
import BackpackBreadcrumb from "@/components/BackpackBreadcrumb/BackpackBreadcrumb";
import FlashcardViewer from "@/components/FlashcardViewer/FlashcardViewer";
import ToolHeading from "@/components/ToolHeading/ToolHeading";

type DefaultSubFlashcardsProps = {
   noteSelected: Note;
   subject: string;
   subjectLevel: string;
}

export default function DefaultSubFlashcards ({ noteSelected, subject, subjectLevel }: DefaultSubFlashcardsProps) {
   const subInfo = subjectCombinator(subject, subjectLevel);
   const [topicSelected, setTopicSelected] = useState<string | null>(null);
   const [aiFlashcards, setAiFlashcards] = useState<Flashcard[] | null>(null);
   
   const { openSplash, closeSplash } = useSplashScreen();
   const { activity } = useStudyActivity();

   function handleLoadingCreateFlashcards () {
      openSplash({
         title: <>Creating Flashcards</>,
         description: <>We are getting the flashcard questions for <b>{titleCase(subjectLevel)} {titleCase(subject)} {topicSelected!}</b>...</>,
         style: "flashcard",
         actions: []
      })
   }
      
   async function updateStudySessionFlashcards (flashcardId: string) {
      if (!flashcardId) return;
      // Use a plan hint only if it belongs to the deck actually created.
      const planTask =
         activity?.type === "flashcards" &&
         activity.topic === topicSelected &&
         activity.subjectInformation === subInfo.subjectFullName
            ? activity.planTask
            : undefined;
      
      await trackPlanActivity({
         subjectInformation: subInfo.subjectFullName,
         sourceId: noteSelected ? noteSelected.noteid! : topicSelected?.toLowerCase()!,
         type: "flashcards",
         resourceId: flashcardId,
         day: planTask?.studyDay! ?? getToday(),
         planId: planTask?.planId,
         event: { kind: "finish", score: null },
      });
   }

   async function handleCreateFlashcardsAI (callback: Function) {
      if (!topicSelected) {
         toast.error("Please select a topic");
         callback();
         return;
      }
      handleLoadingCreateFlashcards();
      const data = await generateUsingAi({
         prompt: flashcardSubjectMakerPrompt({
            topic: topicSelected, subjectLevel: subInfo.subjectLevel, subject: subInfo.subject
         }),
         responseFormat: ResponseFormats.FlashcardMaker
      });

      if (data.success == false) {
         openSplash({
            title: "Error",
            description: data.error,
            style: "error",
            actions: [
               {
                  appearance: "normal",
                  action: () => handleCreateFlashcardsAI(()=>{}),
                  label: <><RotateCcw size={18} /> Try Again</>
               }
            ],
         })
         callback();
         return;
      }
      setAiFlashcards(data.data.flashcards || null);
      callback();
      closeSplash();
            
      // create flashcard and update information in study plan session
      const flashcard = await createFlashcard(subInfo.subjectFullName, JSON.stringify(data.data.flashcards), undefined, topicSelected);
      if (flashcard) {
         await updateStudySessionFlashcards(flashcard.flashcardId!);
      }
   }

   return (
      <AppWrapper>
         <div className="box full">
            <BackpackBreadcrumb
               startingBackpack
               links={[
                  {
                     label: <>{subjectIcon[subInfo.subject]} {titleCase(subjectLevel)} {titleCase(subject)}</>,
                     link: subInfo.subjectPageUrl
                  }
               ]}
            />

            {aiFlashcards ? (<>
               <ToolHeading
                  title="Flashcards"
                  type="flashcards"
                  description={
                     <div className="box full dfb column" style={{ color: subInfo.subjectColor }}>
                        <div className="text-sm full bold-500 text-center">{subInfo.subjectLevel} {subInfo.subject}</div>
                        <div className="text-xs full bold-500 text-center">{topicSelected}</div>
                     </div>
                  }
                  noLoader
               />
               <FlashcardViewer flashcards={aiFlashcards} />
            </>) : (<>
               <ToolHeading
                  title="Flashcards"
                  type="flashcards"
                  description={
                     <span className="text-sm fit bold-500" style={{ color: subInfo.subjectColor }}>
                        {subInfo.subjectLevel} {subInfo.subject}
                     </span>
                  }
               />

               {!noteSelected && (<>
                  <div className="box full pd-1 dfb column gap-15 align-center">
                     <div className="box full dfb column gap-10 pd-1 align-center">
                        <div className="text-m full bold-600 text-center">Choose Topic</div>
                        <ModalSelect
                           title="Choose Topic"
                           options={subInfo.subjectTopics}
                           onSelect={option => setTopicSelected(option)}
                        />
                     </div>
                  </div>
               </>)}
               
               <div className="box full pd-2 dfb column align-center gap-15">
                  <AwaitButton className="xs pd-15 full mw-500 accent-hover radius-20" onClick={handleCreateFlashcardsAI}>
                     <PlayingCardsFan size={18} /> Create Flashcards
                  </AwaitButton>
               </div>
            </>)}
         </div>
      </AppWrapper>
   )
}
