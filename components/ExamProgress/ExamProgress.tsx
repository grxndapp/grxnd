'use client'
import "./ExamProgress.css"
import { KeyboardEvent, ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { useModal } from "@/components/Modal/ModalContext";
import { pluralSuffixer } from "@/lib/str";
import type { ExamProgress } from "@/lib/examProgress";

// The app shows the same card: src/features/studyPlans/ExamProgress.tsx. Keep the wording the same.

type ExamProgressProps = {
   progress: ExamProgress;
   subjectName: string;
   targetGrade: string | null;
   daysToExam: number | null;
}

const topicsLine = ({ topicsCovered, totalTopics }: ExamProgress) =>
   `${topicsCovered} of ${totalTopics} ${pluralSuffixer("topic", totalTopics, "s")} quizzed`;

/** More than this a week isn't a plan anyone could follow, so the advice points at topics instead. */
const MAX_WEEKLY_QUIZZES = 14;

/** One line on what to do next. */
function advice ({ quizzesNeeded, quizzesPerWeek, averageNeeded }: ExamProgress, daysToExam: number | null) {
   if (daysToExam === 0) return "It's exam day. Have a light look over your notes and trust your prep.";
   if (quizzesNeeded === 0) return "You're on target in every topic. Take a quiz now and then to stay sharp.";
   if (daysToExam !== null && daysToExam <= 7) return "Not long to go. Put your energy into the topics below.";
   if (quizzesPerWeek > MAX_WEEKLY_QUIZZES) return "There's a lot to cover, so start with the topics below and work through them one by one.";
   return `Aim for about ${quizzesPerWeek} ${pluralSuffixer("quiz", quizzesPerWeek, "zes")} a week, scoring ${averageNeeded}% or more.`;
}

/** How ready the student is for this plan's exam: a small card, with the detail behind a click. */
export default function ExamProgressCard (props: ExamProgressProps) {
   const { showModal } = useModal();
   const { progress } = props;

   function openDetail () {
      showModal({ content: <ExamProgressDetail {...props} /> });
   }

   function handleKeyDown (event: KeyboardEvent) {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      openDetail();
   }

   return (
      <div
         className="exam-progress-card" role="button" tabIndex={0}
         aria-label={`Exam progress: ${progress.score}% ready. ${topicsLine(progress)}.`}
         onClick={openDetail} onKeyDown={handleKeyDown}
      >
         <Ring progress={progress.score} size={62} delay={0.25}>
            <div className="text-t fit bold-700">{progress.score}%</div>
         </Ring>
         <div className="box full dfb column">
            <div className="text-xxxs full grey-5">Exam Progress</div>
            <div className="text-s full bold-600">{progress.status}</div>
            <div className="text-xxxs full">{topicsLine(progress)}</div>
         </div>
         <ChevronRight size={20} className="exam-progress-chevron" />
      </div>
   )
}

function ExamProgressDetail ({ progress, subjectName, targetGrade, daysToExam }: ExamProgressProps) {
   const { score, status, currentAverage, averageNeeded, focusTopics, strongestTopics } = progress;
   const grade = targetGrade?.trim().toUpperCase();

   return (
      <div className="exam-progress-detail">
         <div className="exam-progress-summary">
            <Ring progress={score} size={130} delay={0.15}>
               <div className="text-l fit bold-700">{score}%</div>
            </Ring>
            <div className="box full">
               <div className="text-m full bold-700 text-center line-height-13 accent-color-gradient-dark-text">{status}</div>
               <div className="text-xxs full text-center grey-5">
                  {subjectName}{grade ? `, aiming for ${grade === "A" ? "an" : "a"} ${grade}` : ""}
               </div>
            </div>
         </div>

         <div className="box full dfb gap-10">
            <Stat value={currentAverage === null ? "None yet" : `${currentAverage}%`} label="Quiz average" />
            <Stat value={`${averageNeeded}%`} label="Average to aim for" />
         </div>

         <div className="text-xxs full line-height-14">{advice(progress, daysToExam)}</div>

         <Topics title="Focus on next" topics={focusTopics} />
         <Topics title="Strongest topics" topics={strongestTopics} />

         <div className="text-xt full grey-5 line-height-14">
            Based on your latest quizzes. Topics you haven't been quizzed on count as 0%.
         </div>
      </div>
   )
}

function Stat ({ value, label }: { value: string; label: string }) {
   return (
      <div className="exam-progress-stat">
         <div className="text-sm full bold-700">{value}</div>
         <div className="text-t full grey-5">{label}</div>
      </div>
   )
}

function Topics ({ title, topics }: { title: string; topics: string[] }) {
   if (!topics.length) return null;
   return (
      <div className="box full dfb column gap-10">
         <div className="text-xxs full bold-600">{title}</div>
         <div className="box full dfb wrap gap-10">
            {topics.map(topic => <div key={topic} className="exam-progress-topic text-t fit bold-500">{topic}</div>)}
         </div>
      </div>
   )
}

const STROKE = 12;

function Ring ({ progress, size, delay, children }: { progress: number; size: number; delay: number; children: ReactNode }) {
   const reduceMotion = useReducedMotion();
   const circle = { cx: 60, cy: 60, r: 60 - STROKE / 2, fill: "none", strokeWidth: STROKE };

   return (
      <div className="exam-progress-ring" style={{ width: size, height: size }}>
         <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle {...circle} stroke="var(--accent-color-10)" />
            {/* At 0 the rounded end would still draw a dot. */}
            {progress > 0 && (
               <motion.circle
                  {...circle} stroke="var(--accent-color)" strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: Math.min(progress, 100) / 100 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
               />
            )}
         </svg>
         {children}
      </div>
   )
}
