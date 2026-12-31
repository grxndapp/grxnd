'use client'
import { useModal } from "@/components/Modal/ModalContext"
import { titleCase } from "@/lib/str"
import { BookCheck, Check, ChevronDown, Notebook, NotebookPen, Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { subjectCombinator } from "../../clientHelper"
import { usePlanTask } from "@/components/StudyActivity/usePlanTask"
import { topicKey } from "@/utils/studyEngine"
import AwaitButton from "@/components/AwaitButton/AwaitButton"
import AppWrapper from "@/components/AppWrapper/AppWrapper"
import NoteViewer from "@/components/NoteViewer/NoteViewer"
import Spacing from "@/components/Spacing/Spacing"
import MultiActionDropdown from "@/components/MultiActionDropdown/MultiActionDropdown"
import DeleteNote from "@/modal-forms/DeleteNote"
import RenameNote from "@/modal-forms/RenameNote"
import BackpackBreadcrumb from "@/components/BackpackBreadcrumb/BackpackBreadcrumb"
import FullNoteViewer from "@/components/NoteViewer/FullNoteViewer"

export default function SubjectNotePage ({ note, subject, subjectLevel }: { note: Note, subjectLevel: string, subject: string }) {
   const router = useRouter();
   const { showModal } = useModal();
   const [noteName, setNoteName] = useState(note['noteName'] ?? '');
   
   const subjectInfo = subjectCombinator(subject, subjectLevel);

   const { current: planActivity, planUrl, track } = usePlanTask("notes", subjectInfo.subjectFullName);

   // Only when the plan sent them here for this note, not for any note they open along the way.
   const isPlanNote = !!planActivity && (planActivity.noteid
      ? planActivity.noteid === note.noteid
      : topicKey(planActivity.topic) === topicKey(JSON.parse(note.noteJson).title) || planActivity.settings?.openId === note.noteid);

   async function handleFinishedReading (callback: Function) {
      await track({ sourceId: planActivity!.planTask!.sourceId!, resourceId: note.noteid, event: { kind: "finish", score: null } });
      callback();
      router.push(planUrl!);
   }

   function handleCreateQuiz () {
      router.push(`${subjectInfo.subjectPageUrl}/start-quiz?noteId=${encodeURIComponent(note.noteid)}`)
   }
   
   function handleDeleteNote () {
      showModal({
         content: <DeleteNote
            note={note}
            onDeleted={() => router.push(`${subjectInfo.subjectPageUrl}/notes`)}
         />
      })
   }
   
   function handleRenameNote () {
      showModal({
         content: <RenameNote
            note={note}
            onRenamed={newName => setNoteName(newName)}
         />
      })
   }

   return (
      <AppWrapper>
         <div className="box full pd-1 dfb align-center gap-10">
            <BackpackBreadcrumb
               links={[{
                  label: <><Notebook size={17} /> {titleCase(subjectLevel)} {titleCase(subject)} Notes</>,
                  link: `${subjectInfo.subjectPageUrl}/notes`
               }]}
            />
            <div className="box fit dfb align-center justify-end">
               <MultiActionDropdown
                  className="xxxs pd-11 pdx-2 outline-black no-shadow radius-20"
                  actions={[
                     {
                        label: <><BookCheck size={17} /> Create Quiz</>,
                        action: handleCreateQuiz,
                        appearance: "accent"
                     },
                     {
                        label: <><NotebookPen size={17} /> Rename Note</>,
                        action: handleRenameNote,
                        appearance: "accent"
                     },
                     {
                        label: <><Trash2 size={17} /> Delete Note</>,
                        action: handleDeleteNote,
                        appearance: "delete"
                     }
                  ]}
               >
                  More <ChevronDown size={16} />
               </MultiActionDropdown>
            </div>
         </div>

         {note.noteType == "study" ? (
            <FullNoteViewer 
               note={JSON.parse(note.noteJson)} noteName={noteName}
            />
         ) : (
            <NoteViewer 
               note={JSON.parse(note.noteJson)} noteName={noteName} noButtons noSubject
               practiceQuiz={handleCreateQuiz}
            />
         )}
         {isPlanNote && (
            <div className="box full pd-2 dfb column align-center">
               <AwaitButton className="xs pd-15 full mw-500 accent-hover radius-20" onClick={handleFinishedReading}>
                  <Check size={18} /> I&apos;ve Read This
               </AwaitButton>
            </div>
         )}
         <Spacing size={4} />
      </AppWrapper>
   )
}