'use client'
import AppWrapper from "@/components/AppWrapper/AppWrapper";
import Spacing from "@/components/Spacing/Spacing";
import Card from "@/components/Card/Card";
import BackpackSubject from "@/components/BackpackSubject/BackpackSubject";
import { useUser } from "@/hooks/useUser";
import { fullSubjectBreakDown } from "@/utils/subjects";
import { NotebookPen, Plus } from "lucide-react";
import { NoteMakerBackpackCardStyles } from "@/styles-extra/styles";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { usePrefetch } from "@/hooks/usePrefetch";
import { lastStudyActivity, userSubjectsFromQn } from "@/utils/backpack";
import { NotesIllustration } from "@/components/StudyMethodIcons/StudyMethodIcons";

type BackPackPageProps = {
   quizzes: QuizT[];
   notes: Note[];
}

export default function BackPackPage ({ quizzes, notes }: BackPackPageProps) {
   const { user } = useUser();
   const router = useRouter();
   const [searchQuery, setSearchQuery] = useState("");
   const userSubjects = userSubjectsFromQn(quizzes, notes);
   usePrefetch(["/note-maker"]);
   
   return (
      <AppWrapper>
         <div className="box full h-full">
            <div className="box full pd-05 dfb column">
               <div className="text-xl bold-700 full accent-color-gradient-dark-text">Your Backpack</div>
               <div className="text-xxs grey-5 full">
                  {(quizzes.length + notes.length) > 1
                     ? 'Your notes, quizzes, everything you need, right here...'
                     : `Hey ${user?.name ?? 'there'}, you haven't learnt or tested yourself. Let's change that!`
                  }
               </div>
            </div>
            
            <div className="box full dfb align-center gap-10 pd-1">
               <input 
                  type="text" className="xxs pd-15 pdx-2 radius-20 full" placeholder="Search Subjects..."
                  value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
               />
               <button 
                  className="xxs pd-14 pdx-2 fit whitespace-nowrap radius-20"
                  onClick={() => router.push("/note-maker")}
               >
                  <Plus size={19} /> <span className="hide-on-mobile">Add Subject</span>
               </button>
            </div>

            {(Object.keys(userSubjects).length < 1) ? (
               <div className="box full dfb wrap gap-10 pd-05">
                  <Card styles={NoteMakerBackpackCardStyles} onClick={() => router.push("/note-maker")}>
                     <div className="box full mt-1 pd-05 accent-color">
                        <NotesIllustration size={70} />
                     </div>
                     <div className="text-ml full bold-600 accent-color">Create a Note</div>
                     <div className="text-xxs full grey-5 mb-15">Use a pdf or any of our subject/topic database to learn something the easiest way</div>
                  </Card>
                  <Spacing size={1} />
               </div>
            ) : (<>
               <div className="box full dfb wrap pd-05" style={{ gap: "10px" }}>
                  {Object.keys(userSubjects)
                  .sort((a,b) => a.localeCompare(b))
                  .filter(s => s.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map((subject, index) => {
                     const fullBd = fullSubjectBreakDown(subject);
                     const subjectLevel = fullSubjectBreakDown(subject).subjectLevel;
                     const isCustomSubject = (subjectLevel == '');
                     
                     return (
                        <BackpackSubject
                           key={index}
                           subject={subject}
                           subjectLevel={subjectLevel}
                           isCustomSubject={isCustomSubject}
                           lastActivity={lastStudyActivity(`${fullBd.subjectLevel} ${fullBd.subject}`, quizzes, notes)}
                        />
                     )
                  })}
               </div>
            </>)}
            <Spacing size={4} />
         </div>
      </AppWrapper>
   )
}
