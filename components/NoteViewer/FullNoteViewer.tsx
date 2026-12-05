'use client'
import { useEffect, useState } from "react";
import { NoteSectionCardStyles } from "@/styles-extra/styles";
import { ChevronDown, ChevronLeft, ChevronRight, Eye, EyeOff } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Spacing from "../Spacing/Spacing";
import Card from "../Card/Card";
import RenderMarkdown from "../RenderMarkdown/RenderMarkdown";
import StudyDiagram from "../StudyDiagram/StudyDiagram";
import ProgressBar from "../ProgressBar/ProgressBar";

type FullNoteViewerProps = {
   note: DeepDiveNote;
   noteName?: string;
}

export default function FullNoteViewer ({ note, noteName }: FullNoteViewerProps) {
   const lineStyles: React.CSSProperties = { whiteSpace: "pre-line" };
   const [sectionIndex, setSectionIndex] = useState<number>(0);
   const [noteOpenSections, setNoteOpenSections] = useState<string[]>(['key_concepts']);
   const [showPracticeSolutions, setShowPracticeSolutions] = useState(false);

   useEffect(() => {
      setNoteOpenSections(prev => (['key_concepts']))
      setShowPracticeSolutions(false);
   }, [sectionIndex])

   function scrollAllToTop() {
      document.scrollingElement?.scrollTo({ top: 0, behavior: "instant" });
      document.querySelectorAll<HTMLElement>("body *").forEach((el) => {
         if (el.scrollTop !== 0) {
            el.scrollTo({ top: 0, behavior: "smooth" });
         }
      });
   }

   function handleToggleNoteSection (sectionName: string) {
      setNoteOpenSections(prev => (
         prev.includes(sectionName)
            ? [ ...prev.filter(section => section !== sectionName) ]
            : [ ...prev, sectionName ]
      ))
   }

   function isNoteSectionOpenChevron (sectionName: string) {
      const iconProps = { color: "#000", size: 20, strokeWidth: 3 }
      return (noteOpenSections.includes(sectionName)) ? <ChevronDown {...iconProps} /> : <ChevronRight {...iconProps} />;
   }

   function currNoteSect () {
      return note.note[sectionIndex];
   }
   
   function hasDiagram (diagram: object) {
      return Object.keys(diagram).includes("type");
   }

   function handleGotoPreviousSection () {
      setSectionIndex(prev => ((prev > 1) ? prev-1 : prev));
      scrollAllToTop();
   }
   
   function handleGotoNextSection () {
      setSectionIndex(prev => ((prev == (note.note.length-1)) ? (note.note.length-1) : prev+1));
      scrollAllToTop();
   }
   
   const noteSectionTitleClassname = "text-xl bold-700 mb-05 full accent-color-gradient-dark-text cursor-pointer no-select"
   const noteSectionClassname = "text-m fit bold-700 mt-1 accent-color-gradient-dark-text cursor-pointer dfb align-center gap-5"
   const diagramSize = 420;

   return (
      <div className="note note-viewer-container">

         {noteName && <div className="text-m full">{noteName}</div>}
         <div className="text-xl bold-700 mb-05 full accent-color-gradient-dark-text">{note.title}</div>
         <div className="box full pd-05 mb-15">
            <div className="text-m full bold-600">Your Progress</div>
            <div className="text-xs full mb-1">{sectionIndex+1} of {note.note.length} sections</div>
            <ProgressBar percentage={((sectionIndex+1)/note.note.length)*100} />
         </div>

         <AnimatePresence mode="wait" initial={false}>
            <motion.div
               key={sectionIndex}
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               transition={{ duration: 0.4, ease: "easeIn" }}
            >
               <div className="text-xl bold-700 mb-05 full accent-color-gradient-dark-text">{currNoteSect().title}</div>
               <div className="text-xxs pd-05 line-height-17" style={lineStyles}><RenderMarkdown content={currNoteSect().overview} /></div>
               {hasDiagram(currNoteSect().diagram) && (
                  <div className="box full pd-15">
                     <StudyDiagram diagram={currNoteSect().diagram} size={diagramSize} />
                  </div>
               )}
               <Spacing size={1} />

               <Card styles={NoteSectionCardStyles}>
                  <div className={noteSectionClassname} onClick={() => handleToggleNoteSection("key_concepts")}>
                     Key Concepts {isNoteSectionOpenChevron("key_concepts")}
                  </div>
                  {noteOpenSections.includes("key_concepts") ? <>
                     {currNoteSect().key_concepts.map((keyConcept, index) => (
                        <div className="text-xxs pd-05" style={lineStyles} key={index}>
                           <RenderMarkdown content={`${keyConcept}`} />
                        </div>
                     ))}
                  </> : <br />}
               </Card>
               <Spacing size={1} />
               
               <Card styles={NoteSectionCardStyles}>
                  <div className={noteSectionClassname} onClick={() => handleToggleNoteSection("rules")}>
                     Rules {isNoteSectionOpenChevron("rules")}
                  </div>
                  {noteOpenSections.includes("rules") ? <>
                     {currNoteSect().rules.map((rule, index) => (
                        (typeof rule == "string")
                           ? (
                              <div className="text-xxs pd-05" style={lineStyles} key={index}>
                                 <RenderMarkdown content={rule} />
                              </div>
                           )
                           : (
                              <div className="text-xxs pd-05 dfb column mb-15" style={lineStyles} key={index}>
                                 <div className="text-xs bold-600 full"><u><RenderMarkdown content={rule.title} styles={{lineHeight:2}} /></u></div>
                                 <div className="text-xxs full pdx-1"><RenderMarkdown content={rule.rule} /></div>
                                 {/* <div className="text-xxs full pdx-1">
                                    <RenderMarkdown content={rule.diagram} />
                                 </div> */}
                              </div>
                           )
                     ))}
                  </> : <br />}
               </Card>
               <Spacing size={1} />
               
               <Card styles={NoteSectionCardStyles}>
                  <div className={noteSectionClassname} onClick={() => handleToggleNoteSection("examples")}>
                     Examples {isNoteSectionOpenChevron("examples")}
                  </div>
                  {noteOpenSections.includes("examples") ? <>
                     {currNoteSect().examples.map((example, index) => (
                        <div className="text-xxs pd-05 dfb column mb-15 pdx-1" style={lineStyles} key={index}>
                           <div className="text-xs full">
                              <div className="text-xs bold-600 full"><u>Example {index+1}</u></div>
                              <RenderMarkdown content={example.question} styles={{lineHeight:2}} />
                           </div>
                           {hasDiagram(example.diagram) && (
                              <div className="box full pd-15">
                                 <StudyDiagram diagram={example.diagram} size={diagramSize} />
                              </div>
                           )}
                           <div className="text-xxs full">
                              <div className="text-xs bold-600 full"><u>Solution {index+1}</u></div>
                              <div className="text-xxs full">
                                 <RenderMarkdown content={example.solution.solution} />
                              </div>
                              {hasDiagram(example.diagram) && (
                                 <div className="box full pd-15">
                                    <StudyDiagram diagram={example.solution.diagram} size={diagramSize} />
                                 </div>
                              )}
                           </div>
                        </div>
                     ))}
                  </> : <br />}
               </Card>
               <Spacing size={1} />
               
               <Card styles={NoteSectionCardStyles}>
                  <div className={noteSectionClassname} onClick={() => handleToggleNoteSection("questions")}>
                     Practice Questions {isNoteSectionOpenChevron("questions")}
                  </div>
                  {noteOpenSections.includes("questions") ? <>
                     <div className="box full dfb column gap-05">
                        {currNoteSect().practiceQuestions.map((question, index) => (
                           <div className="text-xxs pd-05 dfb column pdx-1" style={lineStyles} key={index}>
                              <div className="text-xs full">
                                 <RenderMarkdown content={`**${index+1}** - ${question.question}`} styles={{lineHeight:2}} />
                              </div>
                           </div>
                        ))}
                     </div>
                     {(showPracticeSolutions) ? (<>
                        <br />
                        <div className="text-m fit bold-700 accent-color-gradient-dark-text">Solutions</div>
                        <div className="box full pd-1">
                           <button className="xxs pd-12 pdx-2 accent-color-50 radius-20" onClick={() => setShowPracticeSolutions(false)}>
                              <EyeOff size={17} /> Hide Solutions
                           </button>
                        </div>
                        <div className="box full dfb column gap-20">
                           {currNoteSect().practiceQuestions.map((question, index) => (
                              <div className="text-xxs pd-05 dfb column pdx-1" style={lineStyles} key={index}>
                                 <div className="text-xxs full">
                                    <div className="text-xs bold-600 full"><u>Solution {index+1}</u></div>
                                    <div className="box full">
                                       <RenderMarkdown content={question.solution.solution} />
                                    </div>
                                    {hasDiagram(question.solution.diagram) && (
                                       <div className="box full">
                                          <StudyDiagram diagram={question.solution.diagram} size={diagramSize} />
                                       </div>
                                    )}
                                 </div>
                              </div>
                           ))}
                        </div>
                     </>) : (<>
                        <div className="box full dfb wrap gap-10 pd-1">
                           <button className="xxs pd-14 pdx-2 accent-color-50 radius-20" onClick={() => setShowPracticeSolutions(true)}>
                              <Eye size={17} /> Show Solutions
                           </button>
                        </div>
                     </>)}
                  </> : <br />}
               </Card>
               <Spacing size={1} />
               
               <Card styles={NoteSectionCardStyles}>
                  <div className={noteSectionClassname} onClick={() => handleToggleNoteSection("summary")}>
                     Summary {isNoteSectionOpenChevron("summary")}
                  </div>

                  {noteOpenSections.includes("summary") ? <>
                     <div className="box full pd-15">
                        <RenderMarkdown content={currNoteSect().summary.summaryContent} />
                     </div>
                     {hasDiagram(currNoteSect().summary.diagram) && (
                        <div className="box full">
                           <StudyDiagram diagram={currNoteSect().summary.diagram} size={diagramSize} />
                        </div>
                     )}
                  </> : <></>}
                  
                  <div className="text-xxs full pd-1">{currNoteSect().shortMessage}</div>
                  <div className="box full pd-1 dfb wrap gap-10">
                     {(sectionIndex > 0) && (
                        <button className="xxs pd-14 pdx-2 outline-black tiny-shadow radius-20" onClick={handleGotoPreviousSection}>
                           <ChevronLeft size={17} /> Previous Section
                        </button>
                     )}
                     {(sectionIndex < (note.note.length-1)) && (
                        <button className="xxs pd-14 pdx-2 accent-hover tiny-shadow radius-20" onClick={handleGotoNextSection}>
                           Next Section <ChevronRight size={17} />
                        </button>
                     )}
                  </div>
               </Card>
               <Spacing size={2} />
            </motion.div>
         </AnimatePresence>
         
      </div>
   )
}
