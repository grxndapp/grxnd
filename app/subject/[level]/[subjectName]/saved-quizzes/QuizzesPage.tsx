'use client'
import "@/styles/subject-page.css"
import AppWrapper from "@/components/AppWrapper/AppWrapper";
import Card from "@/components/Card/Card";
import Spacing from "@/components/Spacing/Spacing";
import BackpackBreadcrumb from "@/components/BackpackBreadcrumb/BackpackBreadcrumb";
import { pluralSuffixer, titleCase } from "@/lib/str";
import { formatMilliseconds } from "@/utils/date";
import { anySubjectDefIcon, subjectIcon } from "@/utils/subjects";
import { Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { subjectCombinator } from "../clientHelper";
import { formatNumber } from "@/utils/num";

// The questions (quizJson) only load when a quiz is opened.
type QuizListItem = Omit<SavedQuiz, "quizJson">;

type QuizzesPageProps = {
   savedQuizzes: QuizListItem[];
   subject: string;
   subjectLevel: string;
}

export default function QuizzesPage ({ subject, subjectLevel, savedQuizzes }: QuizzesPageProps) {
   const [searchQuizzes, setSearchQuizzes] = useState('');
   const subjectInfo = subjectCombinator(subject, subjectLevel);
   const subjectLinkIcon = subjectInfo.isDefaultSubject
      ? subjectIcon[subjectInfo.subject]
      : anySubjectDefIcon;

   function applyFilters () {
      return savedQuizzes.filter(savedQuiz => 
         savedQuiz.subject.toLowerCase().includes(searchQuizzes.toLowerCase()) ||
         savedQuiz.subjectLevel.toLowerCase().includes(searchQuizzes.toLowerCase()) ||
         savedQuiz.topic.toLowerCase().includes(searchQuizzes.toLowerCase())
      )
   }

   return (
      <AppWrapper>
         <div className="box full">
            <BackpackBreadcrumb
               links={[{
                  label: <>{subjectLinkIcon} {titleCase(subjectLevel)} {titleCase(subject)}</>,
                  link: subjectInfo.subjectPageUrl
               }]}
            />
            <div className="box full">
               <div className="text-xl full bold-700" style={{ color: subjectInfo.subjectColor }}>
                  {titleCase(subjectLevel)} {titleCase(subject)} Saved Quizzes
               </div>
               <div className="text-xs full">You have {savedQuizzes.length} {pluralSuffixer('note', savedQuizzes.length, 's')}</div>
            </div>

            {(savedQuizzes.length < 1) ? (
               <div className="box full">
                  <div className="text-xs full pd-1 text-left">Take a quiz, save it and it will appear here.</div>
               </div>
            ) : (<>
               <div className="box full dfb pd-1">
                  <input 
                     type="text"
                     className="xs pd-14 pdx-2 full mw-500 radius-20"
                     placeholder="Search Saved Quizzes..."
                     value={searchQuizzes}
                     onChange={(e) => setSearchQuizzes(e.target.value)}
                  />
               </div>
               <Spacing />
               <div className="box full dfb wrap gap-10">
                  {applyFilters().map((savedQuiz, index) => (
                     <QuizCardItem 
                        key={index} savedQuiz={savedQuiz} subjectPageUrl={subjectInfo.subjectPageUrl}
                        subjectInfo={subjectInfo}
                     />
                  ))}
               </div>
            </>)}

            <Spacing size={5} />
         </div>
      </AppWrapper>
   )
}

function QuizCardItem ({ savedQuiz, subjectPageUrl, subjectInfo }: { savedQuiz: QuizListItem, subjectPageUrl: string, subjectInfo: any }) {
   const router = useRouter();

   const quizUrl = `${subjectPageUrl}/saved-quiz/${savedQuiz.quizId}`;

   return (<div className="backpack-subject-quiz-item" onPointerEnter={() => router.prefetch(quizUrl)} onClick={() => router.push(quizUrl)}>
      <div className="box full dfb column gap-5">
         <div className="text-l bold-700" style={{ color: subjectInfo.subjectColor }}>
            {Math.round(savedQuiz.scorePercentage)}%
         </div>
         <div className="text-sm bold-600 full">{savedQuiz.topic}</div>
         <div className="text-s bold-700 accent-color-gradient-dark-text dfb align-center gap-5">
            <Star color='#ffbb00' fill='#ffbb00' size={18} /> {formatNumber(savedQuiz.scorePoints, { useCommas: true })}
         </div>
         <div className="text-xxs pd-05 grey-5 full">
            Took quiz on {formatMilliseconds(new Date(savedQuiz.createdAt).getTime(), true)}
         </div>
      </div>
   </div>)
}