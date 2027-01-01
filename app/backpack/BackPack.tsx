'use client'
import AppWrapper from "@/components/AppWrapper/AppWrapper";
import Spacing from "@/components/Spacing/Spacing";
import Card from "@/components/Card/Card";
import BackpackSubject from "@/components/BackpackSubject/BackpackSubject";
import { useUser } from "@/hooks/useUser";
import { fullSubjectBreakDown } from "@/utils/subjects";
import { ChevronRight, GraduationCap, Plus, Upload } from "lucide-react";
import { NoteMakerBackpackCardStyles } from "@/styles-extra/styles";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { usePrefetch } from "@/hooks/usePrefetch";
import { lastStudyActivity, userSubjectsFromQn } from "@/utils/backpack";
import { NotesIllustration } from "@/components/StudyMethodIcons/StudyMethodIcons";
import { isPastSchool } from "@/lib/studentType";
import { CourseRow } from "@/app/connect/CourseRow";
import { SHOW_CONNECT_UNI } from "@/lib/lms/show";
import type { LmsCourse } from "@/lib/lms/types";

type BackPackPageProps = {
   quizzes: QuizT[];
   notes: Note[];
   /** The uni courses they brought in. */
   courses: LmsCourse[];
   uniConnected: boolean;
}

export default function BackPackPage ({ quizzes, notes, courses, uniConnected }: BackPackPageProps) {
   const { user, userPersonality } = useUser();
   const router = useRouter();
   const [searchQuery, setSearchQuery] = useState("");
   const userSubjects = userSubjectsFromQn(quizzes, notes);
   const offerUni = !uniConnected && isPastSchool(userPersonality?.studentType);
   const search = searchQuery.toLowerCase();
   usePrefetch(SHOW_CONNECT_UNI ? ["/note-maker", "/connect"] : ["/note-maker"]);
   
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

            {offerUni && (
               <div className="connect-card mb-1" style={{ maxWidth: "calc(600px - 10px)" }}>
                  <div className="text-s full bold-600">Get your lectures into Grxnd</div>
                  <p>Connect your uni and we'll bring them in, or upload them yourself.</p>
                  <div className="lecture-ways">
                     <button className="xxs pd-14 radius-20 accent-hover" onClick={() => router.push("/connect")}><GraduationCap size={18} /> Connect my uni</button>
                     <button className="xxs pd-14 radius-20 accent-hover" onClick={() => router.push("/note-maker?custom-subject=1")}><Upload size={18} /> Upload a lecture</button>
                  </div>
               </div>
            )}

            {courses.length > 0 && (<>
               <div className="box full dfb align-center gap-10 pd-05">
                  <div className="text-s bold-600 full">Your courses</div>
                  <div className="text-xxs fit whitespace-nowrap visible-link accent-color dfb align-center" onClick={() => router.push("/connect")}>Manage <ChevronRight size={17} /></div>
               </div>
               <div className="box full dfb wrap pd-05 mb-1" style={{ gap: "10px" }}>
                  {courses.filter(course => course.name.toLowerCase().includes(search)).map(course => (
                     <div key={course.id} className="box full" style={{ maxWidth: "calc(600px - 10px)" }}>
                        <CourseRow course={course} onOpen={() => router.push(`/backpack/course/${course.id}`)} />
                     </div>
                  ))}
               </div>
               {Object.keys(userSubjects).length > 0 && <div className="text-s bold-600 full pd-05">Your notes and quizzes</div>}
            </>)}

            {(Object.keys(userSubjects).length < 1) ? ((offerUni || courses.length > 0) ? null : (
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
            )) : (<>
               <div className="box full dfb wrap pd-05" style={{ gap: "10px" }}>
                  {Object.keys(userSubjects)
                  .sort((a,b) => a.localeCompare(b))
                  .filter(s => s.toLowerCase().includes(search))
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
