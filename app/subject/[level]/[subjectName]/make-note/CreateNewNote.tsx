'use client'
import "@/styles/subject-page.css"
import { titleCase } from "@/lib/str";
import { anySubjectDefIcon, subjectIcon } from "@/utils/subjects";
import { ChevronLeft, File, LibraryBig, Notebook } from "lucide-react";
import { useState } from "react";
import { subjectCombinator } from "../clientHelper";
import { AnimatePresence, motion } from "framer-motion";
import { useStudyActivity } from "@/components/StudyActivity/StudyActivityContext";
import AppWrapper from "@/components/AppWrapper/AppWrapper"
import DocumentNoteMaker from "./DocumentNoteMaker";
import SubjectNoteMaker from "./SubjectNoteMaker";
import Spacing from "@/components/Spacing/Spacing";
import BackpackBreadcrumb from "@/components/BackpackBreadcrumb/BackpackBreadcrumb";
import ToolHeading from "@/components/ToolHeading/ToolHeading";

type CreateNewNoteProps = {
   isDefaultSubject: boolean;
   subjectLevel: string;
   subject: string;
}

type FormType = 'document' | 'subject' | null

export default function CreateNewNote ({ subject, subjectLevel, isDefaultSubject }: CreateNewNoteProps) {
   // cosmetics
   const subjectInfo = subjectCombinator(subject, subjectLevel);
   const { activity } = useStudyActivity();
   const presetTopic = (
      activity?.type === "notes" && 
      activity.subjectInformation == subjectInfo.subjectFullName &&
      activity.topic
   )

   // default subject states and references
   const formTypes: { value: FormType, label: any }[] = [
      { value: "subject", label: <><LibraryBig size={20} /> Choose Topic</> },
      { value: "document", label: <><File size={20} /> Upload File</> }
   ]
   const [stepSection, setStepSection] = useState<"choose" | "action">(presetTopic ? "action" : "choose");
   const [formType, setFormType] = useState<FormType>(presetTopic ? "subject" : null);

   function handleChooseFormType () {
      setTimeout(() => setStepSection("action"), 300);
   }
   
   return (
      <AppWrapper>
         <div className="box full">
            <BackpackBreadcrumb
               links={[
                  {
                     label: <>{subjectInfo.isDefaultSubject ? subjectIcon[subjectInfo.subject] : anySubjectDefIcon} {titleCase(subjectLevel)} {titleCase(subject)}</>,
                     link: subjectInfo.subjectPageUrl
                  }
               ]}
            />

            <div className="box full dfb column align-center">
               <ToolHeading
                  title="Create Note"
                  type="notes"
                  description={
                     <span className="text-sm fit bold-500" style={{ color: subjectInfo.subjectColor }}>
                        {subjectInfo.subjectLevel} {subjectInfo.subject}
                     </span>
                  }
               />
               <div className="box full mw-600">
                  {isDefaultSubject ? (<>
                     <Spacing />
                     <AnimatePresence initial={false} mode="wait">
                        <motion.div
                           key={stepSection}
                           className="box full dfb column gap-05 align-center no-select"
                           initial={{ opacity: 0, x: 100 }}
                           animate={{ opacity: 1, x: 0 }}
                           exit={{ opacity: 0, x: -100 }}
                           transition={{ duration: 0.4, ease: "easeInOut" }}
                        >
                           {stepSection == "choose" ? (<>
                              <div className="box full mw-1200 dfb justify-center wrap gap-15 pd-2">
                                 {formTypes.map(ft => (
                                    <div 
                                       key={ft.value}
                                       className={`create-note-decision-btn ${ft.value == formType ? "selected" : ""}`}
                                       onClick={() => {
                                          setFormType(ft.value)
                                          handleChooseFormType();
                                       }}
                                    >
                                       <div className="text-xs dfb align-center justify-center gap-10 bold-600 full text-center">
                                          {ft.label}
                                       </div>
                                    </div>
                                 ))}
                              </div>
                           </>) : (<>
                              <div className="box full dfb align-center">
                                 <button 
                                    className="xxs accent-color-50 pd-12 pdx-2 radius-20"
                                    onClick={() => {
                                       setFormType(null);
                                       setStepSection("choose")
                                    }}
                                 >
                                    <ChevronLeft size={17} /> Back
                                 </button>
                              </div>
                              {(formType == "document") ? (<>
                                 <DocumentNoteMaker subjectFullName={subjectInfo.subjectFullName}  />
                              </>) : (<>
                                 <SubjectNoteMaker subjectFullName={subjectInfo.subjectFullName} />
                              </>)}
                           </>)}
                        </motion.div>
                     </AnimatePresence>
                  </>) : (<>
                     <DocumentNoteMaker subjectFullName={subjectInfo.subjectFullName}  />
                  </>)}
               </div>
            </div>
         </div>
      </AppWrapper>
   )
}

