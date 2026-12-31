'use client'
import { useSplashScreen } from "@/components/SplashScreen/SplashScreenContext";
import { titleCase } from "@/lib/str";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { subjectCombinator } from "../clientHelper";
import { PlayingCardsFan, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { generateUsingAi } from "@/app/actions/ai";
import { ResponseFormats } from "@/prompts/responseFormats";
import { subjectIcon } from "@/utils/subjects";
import { flashcardSubjectMakerPrompt } from "@/prompts/aiFlashcardsMaker";
import { createFlashcard, getFlashcard } from "@/app/actions/flashcards";
import { topicSourceId, usePlanTask } from "@/components/StudyActivity/usePlanTask";
import { StudyPlanIllustration } from "@/components/StudyMethodIcons/StudyMethodIcons";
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
   const { current: planActivity, settings, planUrl, track } = usePlanTask("flashcards", subInfo.subjectFullName);
   const [topicSelected, setTopicSelected] = useState<string | null>(planActivity?.topic || null);
   const [aiFlashcards, setAiFlashcards] = useState<Flashcard[] | null>(null);
   
   const router = useRouter();
   const { openSplash, closeSplash } = useSplashScreen();
   const [deck, setDeck] = useState<{ flashcardId: string; sourceId: string } | null>(null);
   const [finished, setFinished] = useState(false);

   // The plan already has a set of cards for this topic, so open that one.
   useEffect(() => {
      const planTask = planActivity?.planTask;
      if (!settings?.openId || !planTask?.sourceId) return;
      getFlashcard(settings.openId).then(saved => {
         if (!saved?.flashcardJson) return;
         setAiFlashcards(JSON.parse(saved.flashcardJson));
         setDeck({ flashcardId: saved.flashcardId, sourceId: planTask.sourceId! });
      }).catch(() => {});
   }, [settings?.openId]);

   async function handleFinishedDeck () {
      setFinished(true);
      if (deck) await track({ sourceId: deck.sourceId, resourceId: deck.flashcardId, event: { kind: "finish", score: null } });
   }

   function handleLoadingCreateFlashcards () {
      openSplash({
         title: <>Creating Flashcards</>,
         description: <>We are getting the flashcard questions for <b>{titleCase(subjectLevel)} {titleCase(subject)} {topicSelected!}</b>...</>,
         style: "flashcard",
         actions: []
      })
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
         const sourceId = noteSelected ? noteSelected.noteid : topicSourceId(subInfo.subjectFullName, topicSelected);
         setDeck({ flashcardId: flashcard.flashcardId, sourceId });
         await track({ sourceId, resourceId: flashcard.flashcardId, event: { kind: "start" } });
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
               <FlashcardViewer flashcards={aiFlashcards} onFinish={handleFinishedDeck} />
               {planUrl && (
                  <div className="box full pd-1 dfb column align-center gap-10">
                     {finished ? (
                        <button className="xs pd-15 full mw-500 accent-hover radius-20" onClick={() => router.push(planUrl)}>
                           <StudyPlanIllustration size={23} /> Continue Session
                        </button>
                     ) : (
                        <div className="text-xxs full text-center grey-5">Turn over every card to tick this off</div>
                     )}
                  </div>
               )}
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
                           defaultOption={topicSelected ? subInfo.subjectTopics.indexOf(topicSelected) : undefined}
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
