'use client'
import Link from "next/link";
import { motion } from "framer-motion";

export type StudyStreak = {
   currentStreak: number;
   longestStreak: number;
   studiedToday: boolean;
}

const lit = { outer: "#ff7a1a", inner: "#ffc83d", text: "#e85d04" };
const unlit = { outer: "#c3c6d6", inner: "#e4e6ef", text: "#464646" };

/** Orange once they've studied today, grey until then. The app's version is src/features/streak/Streak.tsx. */
export function StreakCount ({ streak, className, flame = 20 }: { streak: StudyStreak; className: string; flame?: number }) {
   const look = streak.studiedToday ? lit : unlit;
   return (
      <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
         <motion.svg
            width={flame * 14 / 24} height={flame * 19 / 24} viewBox="5 3 14 19" aria-hidden="true" style={{ flexShrink: 0 }}
            initial={streak.studiedToday ? { scale: 0 } : false} animate={{ scale: 1 }}
            transition={{ duration: 0.36, ease: "backOut" }}
         >
            <path fill={look.outer} d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
            <path fill={look.inner} d="M12.4 12.2c.3 1.3.9 2 1.6 2.8.7.8 1.2 1.5 1.2 2.5a3.2 3.2 0 0 1-6.4 0c0-.6.2-1.1.4-1.5 1.9-.1 3-1.7 3.2-3.8z" />
         </motion.svg>
         <span className={className} style={{ color: look.text }}>{streak.currentStreak}</span>
      </div>
   )
}

/** The small flame next to the date on Home. Nobody without a streak sees anything. */
export function HomeStreak ({ streak }: { streak: StudyStreak }) {
   if (!streak.currentStreak) return null;
   const label = `${streak.currentStreak} day study streak. ${streak.studiedToday ? "You've studied today." : "Study today to keep it."}`;
   return (
      <Link href="/profile" aria-label={label} title={label} style={{ display: "flex", textDecoration: "none" }}>
         <StreakCount streak={streak} className="text-xs fit bold-700 line-height-10" />
      </Link>
   )
}

/** The one line under the number, if there is something to do or celebrate. */
function streakMessage ({ currentStreak, longestStreak, studiedToday }: StudyStreak) {
   if (!longestStreak) return "Make your first note, quiz or flashcards to start a streak.";
   if (!currentStreak) return "Make a note, quiz or flashcards today to start a new streak.";
   if (!studiedToday) return "Make a note, quiz or flashcards today to keep your streak.";
   if (currentStreak > 1 && currentStreak >= longestStreak) return "This is your best streak yet!";
   return null;
}

/** What the profile's streak card shows, including for new users and after a streak ends. */
export function StreakSummary ({ streak }: { streak: StudyStreak }) {
   const message = streakMessage(streak);
   return (
      <div className="box full dfb column">
         <div className="box full dfb align-center gap-10">
            <div className="text-s bold-500 line-height-12">Day Streak</div>
            {streak.longestStreak > 0 && (
               <div className="text-xxs fit whitespace-nowrap grey-5 line-height-12">
                  Best: <b>{streak.longestStreak} {streak.longestStreak === 1 ? "day" : "days"}</b>
               </div>
            )}
         </div>
         <StreakCount streak={streak} className="text-xxl bold-800 line-height-12" flame={34} />
         {message && <div className="text-xxs grey-5 full">{message}</div>}
      </div>
   )
}
