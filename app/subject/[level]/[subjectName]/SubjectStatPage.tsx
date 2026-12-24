'use client'
import "@/styles/subject-page.css"
import { titleCase } from "@/lib/str"
import { customSubjectToBoldColor, subjectColors } from "@/utils/subjects"
import { ChevronRight, Edit3, Plus } from "lucide-react"
import { useRouter } from "next/navigation"
import { getSubjectPageUrl } from "./helper"
import { FillInTheBlankIllustration, FlashcardsIllustration, LyricGimmickIllustration, SixtySevenIllustration } from "@/components/StudyMethodIcons/StudyMethodIcons"
import { NoteMakingLoader, QuizLoader } from "@/components/SubjectLoaders/SubjectLoaders"
import { usePrefetch } from "@/hooks/usePrefetch"
import AppWrapper from "@/components/AppWrapper/AppWrapper"
import Spacing from "@/components/Spacing/Spacing"
import StudyMethodCard from "@/components/StudyMethodCard/StudyMethodCard"
import BackpackBreadcrumb from "@/components/BackpackBreadcrumb/BackpackBreadcrumb"

type SubjectStatPageProps = {
   quizzes: QuizT[];
   subject: string;
   subjectLevel: string;
   notes: Note[]; 
}

export default function SubjectStatPage ({ quizzes, subject, subjectLevel }: SubjectStatPageProps) {
   const router = useRouter();

   const totalPercentage = quizzes.reduce((agg: number, quiz) => agg + quiz.scorePercentage, 0);
   const averagePercentage = (totalPercentage/quizzes.length);

   const subjectColor = subjectLevel ? subjectColors[titleCase(subject)] : customSubjectToBoldColor(titleCase(subject));
   const subjectPageUrl = getSubjectPageUrl(subject, subjectLevel);
   const studyMethodIconSize = 40;
   usePrefetch(
      ["start-quiz", "make-note", "saved-quizzes", "notes", "fill-in-the-blank", "flashcards", "lyric-gimmick"]
         .map(page => `${subjectPageUrl}/${page}`)
   );

   return (
      <AppWrapper>
         <div className="box w-full h-full">
            <BackpackBreadcrumb
               startingBackpack
               links={[]}
            />

            <div className="box full dfb column gap-5">
               <div className="text-xl bold-700 full no-trans" style={{ color: subjectColor }}>{titleCase(subjectLevel)} {titleCase(subject)}</div>
               <div className="box full">
                  <div className="text-xs full">
                     {quizzes.length > 0 ? (<>
                        <b style={{ color: subjectColor }}>{Math.round(averagePercentage)}%</b>
                        {" "}Average Score
                     </>) : (<>
                        You haven't done a quiz yet. Test yourself!
                     </>)}
                  </div>
               </div>
            </div>

            <Spacing />
            <div className="box full hide-on-mobile">
               <div className="box full dfb align-center gap-10">
                  <button className='xxs fit pd-15 pdx-3 radius-20 accent-hover tiny-shadow' onClick={() => router.push(`${subjectPageUrl}/start-quiz`)}>
                     <Edit3 size={17} /> Take a Quiz
                  </button>
                  <button className='xxs fit pd-15 pdx-3 radius-20 outline-black tiny-shadow' onClick={() => router.push(`${subjectPageUrl}/make-note`)}>
                     <Plus size={17} /> Create Note
                  </button>
               </div>
            </div>
            <div className="box full hide-on-pc">
               <div className="box full dfb column gap-10">
                  <button className='xxs full pd-15 radius-20 accent-hover tiny-shadow' onClick={() => router.push(`${subjectPageUrl}/start-quiz`)}>
                     <Edit3 size={17} /> Take a Quiz
                  </button>
                  <button className='xxs full pd-15 radius-20 outline-black tiny-shadow' onClick={() => router.push(`${subjectPageUrl}/make-note`)}>
                     <Plus size={17} /> Create Note
                  </button>
               </div>
            </div>

            <Spacing size={2} />
            <div className="box full dfb column gap-5">
               <div className="text-l bold-700 full no-trans" style={{ color: subjectColor }}>Your Work</div>
               <div className="text-xs">All the materials and questions you've done in <b style={{ color: subjectColor }}>{titleCase(subjectLevel)} {titleCase(subject)}</b></div>
               <div className="box full pd-15 dfb wrap gap-10">

                  <div className="subject-page-my-work-card-btn" onClick={() => router.push(`${subjectPageUrl}/saved-quizzes`)}>
                     <div className="box full dfb column gap-5">
                        <QuizLoader size={80} />
                        <div className="box full dfb align-center gap-10">
                           <div className="text-m bold-700 accent-color-gradient-dark-text">Quizzes</div>
                           <ChevronRight size={20} />
                        </div>
                        <div className="text-xs full">Review your past quizzes</div>
                     </div>
                  </div>

                  <div className="subject-page-my-work-card-btn" onClick={() => router.push(`${subjectPageUrl}/notes`)}>
                     <div className="box full dfb column gap-5">
                        <NoteMakingLoader size={80} />
                        <div className="box full dfb align-center gap-10">
                           <div className="text-m bold-700 accent-color-gradient-dark-text">Notes</div>
                           <ChevronRight size={20} />
                        </div>
                        <div className="text-xs full">Open your saved notes</div>
                     </div>
                  </div>

               </div>
            </div>

            <Spacing size={2} />
            <div className="box full dfb column gap-5">
               <div className="text-l bold-700 full no-trans" style={{ color: subjectColor }}>Study Methods</div>
               <div className="text-xs">Explore different ways you can study <b style={{ color: subjectColor }}>{titleCase(subjectLevel)} {titleCase(subject)}</b></div>
               <div className="box full pd-15 dfb wrap gap-10">
                  <StudyMethodCard
                     icon={<FillInTheBlankIllustration size={studyMethodIconSize} />}
                     onClick={() => router.push(`${subjectPageUrl}/fill-in-the-blank`)}
                     title="Fill in the Blank"
                     description="Perfect for theory and understanding"
                  />
                  <StudyMethodCard
                     icon={<FlashcardsIllustration size={studyMethodIconSize} />}
                     onClick={() => router.push(`${subjectPageUrl}/flashcards`)}
                     title="Quick Learn"
                     description="Learn a topic very fast with fast (flash) cards"
                  />
                  <StudyMethodCard
                     icon={<LyricGimmickIllustration size={studyMethodIconSize} />}
                     onClick={() => router.push(`${subjectPageUrl}/lyric-gimmick`)}
                     title="Lyric Gimmick"
                     description="Helps you learn any concept with stories, analogies or lyrics"
                  />
                  <StudyMethodCard
                     icon={<SixtySevenIllustration width={studyMethodIconSize} height={studyMethodIconSize} size={studyMethodIconSize} />}
                     // onClick={() => router.push(`${subjectPageUrl}/make-note`)}
                     title="67 Way"
                     description="Coming Soon. Secret Sauce Geniuses use"
                  />
               </div>
            </div>

            <Spacing size={4} />
         </div>
      </AppWrapper>
   )
}