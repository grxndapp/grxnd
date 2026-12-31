'use client'
import { useSplashScreen } from "@/components/SplashScreen/SplashScreenContext";
import { titleCase } from "@/lib/str";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { subjectCombinator } from "../clientHelper";
import { Edit2, PlayingCardsFan, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { generateUsingAi } from "@/app/actions/ai";
import { ResponseFormats } from "@/prompts/responseFormats";
import { anySubjectDefIcon } from "@/utils/subjects";
import { flashcardNoteMakerPrompt } from "@/prompts/aiFlashcardsMaker";
import { usePlanTask } from "@/components/StudyActivity/usePlanTask";
import { HomePageCardStyles } from "@/styles-extra/styles";
import { FlashcardsIllustration, StudyPlanIllustration } from "@/components/StudyMethodIcons/StudyMethodIcons";
import { createFlashcard, getFlashcard } from "@/app/actions/flashcards";
import ModalSelect from "@/components/ModalSelect/ModalSelect";
import AppWrapper from "@/components/AppWrapper/AppWrapper";
import AwaitButton from "@/components/AwaitButton/AwaitButton";
import BackpackBreadcrumb from "@/components/BackpackBreadcrumb/BackpackBreadcrumb";
import FlashcardViewer from "@/components/FlashcardViewer/FlashcardViewer";
import ToolHeading from "@/components/ToolHeading/ToolHeading";
import Card from "@/components/Card/Card";
import ContentTransition from "@/components/ContentTransition/ContentTransition";

type CustomSubFlashcardsPageProps = {
   noteSelected: Note;
   notes: Note[];
   subject: string;
   subjectLevel: string;
}

export default function CustomSubFlashcardsPage ({ notes, noteSelected: actualNoteSelected, subject, subjectLevel }: CustomSubFlashcardsPageProps) {
   const subInfo = subjectCombinator(subject, subjectLevel);
   const [noteSelected, setNoteSelected] = useState<Note | null>(actualNoteSelected ?? null);
   const [aiFlashcards, setAiFlashcards] = useState<Flashcard[] | null>(null);
   
   const router = useRouter();
   const { openSplash, closeSplash } = useSplashScreen();
   const { current: planActivity, settings, planUrl, track } = usePlanTask("flashcards", subInfo.subjectFullName);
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
         description: <>We are getting the flashcard questions for <b>{titleCase(subjectLevel)} {titleCase(subject)} {JSON.parse(noteSelected?.noteJson!).title!}</b>...</>,
         style: "flashcard",
         actions: []
      })
   }
   
   async function handleCreateFlashcards (callback: Function) {
      if (!noteSelected) {
         toast.error("Please select a note");
         callback();
         return;
      }
      handleLoadingCreateFlashcards();
      const data = await generateUsingAi({
         prompt: flashcardNoteMakerPrompt({  note: noteSelected.noteJson }),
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
                  action: () => handleCreateFlashcards(()=>{}),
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
      const flashcard = await createFlashcard(subInfo.subjectFullName, JSON.stringify(data.data.flashcards), noteSelected.noteid);
      if (flashcard) {
         const sourceId = noteSelected.noteid;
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
                     label: <>{anySubjectDefIcon} {titleCase(subjectLevel)} {titleCase(subject)}</>,
                     link: subInfo.subjectPageUrl
                  }
               ]}
            />

            <ContentTransition triggerKey={aiFlashcards ? '1' : '0'} type="fade">
               {aiFlashcards ? (<>
                  <ToolHeading
                     title="Flashcards"
                     type="flashcards"
                     description={
                        <div className="box full dfb column" style={{ color: subInfo.subjectColor }}>
                           <div className="text-sm full bold-500 text-center">{subInfo.subjectLevel} {subInfo.subject}</div>
                           <div className="text-xs full bold-500 text-center">{JSON.parse(noteSelected?.noteJson!).title}</div>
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
                        <span className="text-sm fit bold-500" style={{ color: subInfo.subjectColor }}>{subInfo.subjectLevel} {subInfo.subject}</span>
                     }
                  />

                  {!noteSelected ? (<>
                     <div className="box full pd-1 dfb column gap-15 align-center">
                        <div className="box full dfb column gap-10 pd-1 align-center">
                           <div className="text-m full bold-600 text-center">Choose Note</div>
                           <ModalSelect
                              title="Choose Note"
                              options={notes.map(n => JSON.parse(n.noteJson).title)}
                              onSelect={(option, index) => setNoteSelected(notes.find((_,i) => i == index)!)}
                           />
                        </div>
                     </div>
                  </>) : (<>
                     <div className="box full pd-2 dfb column gap-15 align-center">
                        <Card 
                           styles={{ ...HomePageCardStyles, cursor: "pointer" }}
                           onClick={() => { if (notes && notes.length > 0) setNoteSelected(null); }}
                        >
                           <div className="box full dfb align-center gap-10">
                              <div className="box fit h-full pd-05 dfb align-center justify-center">
                                 <FlashcardsIllustration size={50} />
                              </div>
                              <div className="box full dfb column">
                                 <div className="text-xs full bold-600 break-word">
                                    {JSON.parse(noteSelected.noteJson).title}
                                 </div>
                                 {(notes && notes.length > 0) ? (<>
                                    <div className="text-xxs dfb align-center break-word gap-5 accent-color bold-600 full visible-link">
                                       <Edit2 size={17} /> Change Note
                                    </div>
                                 </>) : (<>
                                    <div className="text-xxs full grey-5">Note</div>
                                 </>)}
                              </div>
                           </div>
                        </Card>
                     </div>
                  </>)}

                  <div className="box full pd-2 dfb column align-center gap-15">
                     <AwaitButton className="xs pd-15 full mw-500 accent-hover radius-20" onClick={handleCreateFlashcards}>
                        <PlayingCardsFan size={18} /> Create Flashcards
                     </AwaitButton>
                  </div>
               </>)}
            </ContentTransition>
         </div>
      </AppWrapper>
   )
}
