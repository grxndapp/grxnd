'use client'
import AppWrapper from '@/components/AppWrapper/AppWrapper'
import Card from '@/components/Card/Card'
import ProgressBar from '@/components/ProgressBar/ProgressBar'
import Spacing from '@/components/Spacing/Spacing'
import { useUser } from '@/hooks/useUser'
import { HomePageCardStyles, SessionCompletedCardStyles } from '@/styles-extra/styles'
import { calculateLevel } from '@/utils/level-system'
import { formatNumber } from '@/utils/num'
import { useRouter } from 'next/navigation'
import { subjectCombinator } from '../subject/[level]/[subjectName]/clientHelper'
import { fullSubjectBreakDown } from '@/utils/subjects'
import { Plus, Star, Upload, UserRound } from 'lucide-react'
import { WavingCharacterLoader } from '@/components/SubjectLoaders/SubjectLoaders'
import { useModal } from '@/components/Modal/ModalContext'
import { FourthCodeFound } from '@/components/GiveawayHints/GiveawayHints'
import userDefaultImage from "@/public/user-def.png"
import LoadingPage from './loading'
import { useSession } from 'next-auth/react'
import { CustomIcon } from '@/components/Icons/Icon'
import { StreakSummary, type StudyStreak } from '@/components/Streak/Streak'
import CountUp from '@/components/CountUp/CountUp'

type MyScorePageProps = {
   /** From the server, because useUser only loads the score once, when the site is opened. */
   userScore: number;
   leaderboardRank: number;
   streak: StudyStreak;
   userQuizzes: {
      subject: string;
      subjectLevel: string;
      topic: string;
      scorePoints: number;
   }[];
}

export default function MyScorePage ({ userQuizzes, userScore, leaderboardRank, streak }: MyScorePageProps) {
   const { data: session } = useSession();
   const { user, authentication, userPersonality } = useUser();
   const { showModal } = useModal();
   const router = useRouter();

   const userLevel = calculateLevel(userScore);

   function getSubjectInfo (subjectLevel: string, subject: string) {
      const fullBd = fullSubjectBreakDown(`${subjectLevel} ${subject}`);
      return subjectCombinator(fullBd.subject, fullBd.subjectLevel);
   }

   function handleFoundFourthCode () {
      showModal({
         content: <FourthCodeFound />
      })
   }

   if (authentication === "loading" || authentication == "unloaded") return <LoadingPage />;

   return (
      <AppWrapper>
         <div className="box full h-full dfb column align-center">
            <div className="box full mw-600">

               <div className="box full dfb column line-height-10 pd-3">
                  <CountUp value={userScore} className="text-xxxb full bold-800 accent-color-gradient-dark-text text-center line-height-10" />
                  <div className="text-xxs bold-500 full text-center gap-10 line-height-10">
                     LEVEL {userLevel.currentLevel}
                  </div>
               </div>

               <div className="box full dfb column gap-10 line-height-10">
                  <ProgressBar percentage={userLevel.progress} thick />
                  <div className="box full dfb align-center">
                     <div className="text-xxxxs bold-600 full gap-10 line-height-10">
                        {userLevel.pointsTillNextLevel} points till{" "}
                        <span className="text-xxxxs bold-600 accent-color line-height-10" style={{display:"inline"}}>Level {userLevel.nextLevel}</span>
                     </div>
                     <div className="text-xxxxs bold-600 full gap-10 line-height-10 text-right">
                        {formatNumber(userLevel.pointsTillNextLevel + userScore, { useCommas: true })}
                     </div>
                  </div>
               </div>

               <Spacing />

               <div className="box full dfb wrap gap-10 pd-1">
                  <Card styles={SessionCompletedCardStyles}>
                     <div className="box full dfb gap-20">
                        <div className="box full dfb column">
                           <div className="text-s bold-500 line-height-12">Overall Rank</div>
                           <div className="text-xxl bold-800 line-height-12 accent-color-gradient-text">#{leaderboardRank}</div>
                        </div>
                     </div>
                  </Card>
                  <Card styles={SessionCompletedCardStyles}>
                     <StreakSummary streak={streak} />
                  </Card>
               </div>

               <Spacing />

               <div className="box full dfb column gap-10">
                  <div className="text-l bold-700 full">Recent Activity</div>
                  {userQuizzes.length === 0 && (<>
                     {userPersonality?.studentType == "school" ? (
                        <Card styles={HomePageCardStyles}>
                           <div className="box full pd-1">
                              <WavingCharacterLoader size={100} />
                           </div>
                           <div className="text-m bold-600 full">Let's get you started 👋</div>
                           <div className="text-s pd-05 mb-1">Choose a topic from a subject and start revising with study notes, quizzes or flashcards.</div>
                           <div className="box full dfb column gap-10 align-center pd-1">
                              <button 
                                 className="xs pd-15 full radius-20 accent-hover"
                                 onClick={() => router.push(`/note-maker${userPersonality?.studentType == "school" ? "" : "?custom-subject=1"}`)}
                              >
                                 <Plus size={18} /> Make Note
                              </button>
                           </div>
                        </Card>
                     ) : (
                        <Card styles={HomePageCardStyles}>
                           <div className="box full pd-1">
                              <WavingCharacterLoader size={100} />
                           </div>
                           <div className="text-m bold-600 full">Let's get you started 👋</div>
                           <div className="text-s pd-05 mb-1">Upload a lecture document and we'll turn it into study notes, quizzes or flashcards.</div>
                           <div className="box full dfb column gap-10 align-center pd-1">
                              <button 
                                 className="xs pd-15 full radius-20 accent-hover"
                                 onClick={() => router.push(`/note-maker${userPersonality?.studentType == "school" ? "" : "?custom-subject=1"}`)}
                              >
                                 <Upload size={18} /> Upload
                              </button>
                           </div>
                        </Card>
                     )}
                  </>)}
                  {userQuizzes.map((quiz, index) => (
                     <Card key={index} styles={HomePageCardStyles}>
                        <div className="box full dfb column gap-5">
                           <div className="text-xl bold-700 accent-color-gradient-dark-text dfb align-center gap-5">
                              <Star color='#ffbb00' fill='#ffbb00' size={28} /> {formatNumber(quiz.scorePoints, { useCommas: true })}
                           </div>
                           <div className="text-xxs bold-600 full" style={{ color: getSubjectInfo(quiz.subjectLevel, quiz.subject).subjectColor }}>
                              {quiz.topic}
                           </div>
                           <div className="text-xxs full bold-600">
                              {getSubjectInfo(quiz.subjectLevel, quiz.subject).subjectFullName} Quiz
                           </div>
                        </div>
                     </Card>
                  ))}
               </div>

               <Spacing />

               <div className="box full pd-1">
                  <Card styles={SessionCompletedCardStyles}>
                     <div className="box full dfb column">
                        <div className="box full mb-05">
                           <CustomIcon url={session?.user?.image! || userDefaultImage.src} size={50} round />
                        </div>
                        <div className="text-ml bold-600 line-height-12">{user?.name}</div>
                        <div className="text-s full mb-1">Manage your account settings below</div>
                        <button 
                           className="xs pd-15 full radius-20 accent-hover"
                           onClick={() => router.push("/settings")}
                        >
                           <UserRound size={18} /> Account Settings
                        </button>
                     </div>
                  </Card>
               </div>

               <Spacing />

               {userScore >= 3500 && (
                  <div className="box full pd-1">
                     <button className='xxs pd-12 pdx-12 radius-20 accent-hover' onClick={handleFoundFourthCode}>
                        What's this? 👀
                     </button>
                  </div>
               )} 
            </div>
            <Spacing size={5} />
         </div>
      </AppWrapper>
   )
}
