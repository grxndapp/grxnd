'use client'
import AppWrapper from '@/components/AppWrapper/AppWrapper'
import Card from '@/components/Card/Card'
import PlayerLeaderboard from '@/components/PlayerLeaderboard/PlayerLeaderboard'
import ProgressBar from '@/components/ProgressBar/ProgressBar'
import Spacing from '@/components/Spacing/Spacing'
import SwitchSlide from '@/components/SwitchSlide/SwitchSlide'
import { useUser } from '@/hooks/useUser'
import { HomePageCardStyles, SessionCompletedCardStyles } from '@/styles-extra/styles'
import { formatMilliseconds, getWeekRange } from '@/utils/date'
import { calculateLevel } from '@/utils/level-system'
import { formatNumber } from '@/utils/num'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { subjectCombinator } from '../subject/[level]/[subjectName]/clientHelper'
import { fullSubjectBreakDown } from '@/utils/subjects'
import { Star } from 'lucide-react'

type LeaderboardPlayerInfo = {
   userid: string;
   name: string;
   score: number;
}

type LeaderboardPageProps = {
   allTime: LeaderboardPlayerInfo[];
   thisWeek: LeaderboardPlayerInfo[];
   leaderboardRank: number;
   userQuizzes: {
      subject: string;
      subjectLevel: string;
      topic: string;
      scorePoints: number;
   }[];
}

export default function LeaderboardPage ({ userQuizzes, leaderboardRank, allTime, thisWeek }: LeaderboardPageProps) {
   const { end } = getWeekRange();
   const router = useRouter();
   const { userScore } = useUser();
   const [leaderboardType, setLeaderboardType] = useState("this-week");

   const userLevel = calculateLevel(userScore);

   function getSubjectInfo (subjectLevel: string, subject: string) {
      const fullBd = fullSubjectBreakDown(`${subjectLevel} ${subject}`);
      return subjectCombinator(fullBd.subject, fullBd.subjectLevel);
   }

   return (
      <AppWrapper>
         <div className="box full h-full dfb column align-center">
            <div className="box full mw-600">

               <div className="box full dfb column line-height-10 pd-3">
                  <div className="text-xxxb full bold-800 accent-color-gradient-dark-text text-center line-height-10">
                     {formatNumber(userScore, { useCommas: true })}
                  </div>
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

               <div className="box full pd-1">
                  <Card styles={SessionCompletedCardStyles}>
                     <div className="box full dfb column">
                        <div className="text-m bold-600 line-height-12">Overall Rank</div>
                        <div className="text-xxl bold-800 line-height-12 accent-color-gradient-text">#{leaderboardRank}</div>
                     </div>
                  </Card>
               </div>

               <Spacing />

               <div className="box full dfb column gap-10">
                  <div className="text-l bold-700 full">Recent Activity</div>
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



            </div>
            <Spacing size={5} />
         </div>
      </AppWrapper>
   )
}
