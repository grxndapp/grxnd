'use client'
import "./TodayCard.css"
import Link from "next/link";
import { ArrowRight, BookOpen, Check, ChevronRight, CircleHelp, GraduationCap, Layers, ListChecks, PencilLine, type LucideIcon } from "lucide-react";
import { SubjectIconBubble } from "@/styles-extra/styles";
import { sessionProgress } from "@/utils/studyEngine";
import { formatTaskTime, taskCta, taskHint, taskLabel } from "../StudyPlanTask/StudyPlanTask";

const icons: Record<StudyTask["type"], LucideIcon> = { quiz: CircleHelp, notes: BookOpen, flashcards: Layers, fitb: PencilLine };
const MOST_ROWS = 3;

type TodayCardProps = {
   subject: { subjectFullName: string; subjectPastelColor: string; isDefaultSubject: boolean; subjectIcon: React.ReactNode };
   tasks: StudyTask[];
   daysLeft: number | null;
   passMark: number;
   planUrl: string;
   onOpen: (task: StudyTask) => void;
}

/** Today's work for one subject: what's next with one button, then the other tasks as rows. */
export default function TodayCard ({ subject, tasks, daysLeft, passMark, planUrl, onOpen }: TodayCardProps) {
   const { open, completed, total } = sessionProgress(tasks);
   const [next, ...later] = open;
   const rows = [...later, ...tasks.filter(task => task.done)];
   const hint = taskHint(next, passMark);
   const NextIcon = icons[next.type];

   return (
      <div className="today-card">
         <div className="today-top">
            <Link href={planUrl} className="today-subject">
               <div style={{ ...SubjectIconBubble, background: subject.subjectPastelColor }}>
                  {subject.isDefaultSubject ? subject.subjectIcon : <GraduationCap size={20} />}
               </div>
               <div className="today-text">
                  <div className="text-m bold-700 accent-color-gradient-dark-text line-height-12 today-clamp">{subject.subjectFullName}</div>
                  {daysLeft !== null && <div className="text-xxxs grey-5">{daysLeft === 1 ? "Exam tomorrow" : `Exam in ${daysLeft} days`}</div>}
               </div>
               <ChevronRight size={19} />
            </Link>

            {total > 1 && (
               <div className="today-progress">
                  <div aria-hidden="true">{tasks.map((task, i) => <i key={task.id} className={i < completed ? "done" : ""} />)}</div>
                  <span>{completed} of {total} done</span>
               </div>
            )}

            <div className="today-next">
               <div>
                  <span className="today-icon"><NextIcon size={19} /></span>
                  <div className="today-text">
                     <div className="text-xs bold-600 line-height-12 today-clamp">{next.source.name}</div>
                     <div className="today-note">{taskLabel(next)} · {formatTaskTime(next.minutes)}</div>
                  </div>
               </div>
               <button className="xs pd-13 full accent-hover radius-20" onClick={() => onOpen(next)}>
                  {taskCta(next)} <ArrowRight size={16} />
               </button>
               {hint && <div className="today-note text-center">{hint}</div>}
            </div>
         </div>

         {rows.slice(0, MOST_ROWS).map(task => {
            const Icon = icons[task.type];
            return task.done ? (
               <Link key={task.id} href={planUrl} className="today-row line finished">
                  <span className="today-icon done"><Check size={19} /></span>
                  <RowText name={task.source.name} note={`${taskLabel(task)} · Done`} />
               </Link>
            ) : (
               <button key={task.id} className="today-row line" onClick={() => onOpen(task)}>
                  <span className="today-icon"><Icon size={19} /></span>
                  <RowText name={task.source.name} note={`${taskLabel(task)} · ${formatTaskTime(task.minutes)}`} />
                  <ChevronRight size={19} />
               </button>
            )
         })}
         {rows.length > MOST_ROWS && (
            <Link href={planUrl} className="today-row line">
               <span className="today-icon"><ListChecks size={19} /></span>
               <RowText name={`View all ${total} tasks`} />
               <ChevronRight size={19} />
            </Link>
         )}
      </div>
   )
}

export function RowText ({ name, note }: { name: string; note?: string }) {
   return (
      <div className="today-text">
         <div className="today-name today-clamp">{name}</div>
         {note && <div className="today-note">{note}</div>}
      </div>
   )
}
