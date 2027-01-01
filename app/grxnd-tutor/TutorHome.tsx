'use client'
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
   ArrowRight, Calculator, CalendarPlus, Check, ChevronRight, ClipboardList, FilePen, FlaskConical, type LucideIcon,
} from "lucide-react";
import Card from "@/components/Card/Card";
import { useOpenPlanTask } from "@/components/StudyActivity/usePlanTask";
import { formatTaskTime, taskCta, taskLabel } from "@/components/StudyPlanTask/StudyPlanTask";
import { diaryDays, entryNames, toolCards, toolOf, type DiaryEntry, type ToolCard } from "@/lib/tutorHome";
import { HomePageCardStyles, MakeStudyPlanCtaCardStyles } from "@/styles-extra/styles";
import type { StudyPlan, StudySession } from "@/types/global2";

export type NextTask = { plan: StudyPlan; session: StudySession; task: StudyTask; subjectFullName: string };

const day = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" });

type TodayCardProps = {
   name: string;
   /** What the tutor says about today. */
   note: string;
   now: number;
   next: NextTask | null;
   /** They have Pro but no study plan yet. */
   offerPlan: boolean;
}

/** Today's page of the diary: a hello, what the tutor knows, and the next thing to do. */
export function TodayCard ({ name, note, now, next, offerPlan }: TodayCardProps) {
   return (
      <Card styles={{ ...MakeStudyPlanCtaCardStyles, maxWidth: "none" }}>
         <div className="text-xxxs grey-5 bold-500">{day.format(now)}</div>
         <div className="text-ml bold-700 full accent-color-gradient-dark-text">Hi {name}</div>
         <div className="text-xs full">{note}</div>
         {next ? <NextUp {...next} /> : offerPlan ? (
            <Link href="/study-plans/create" className="tutor-plan-link text-xxs bold-600 accent-color"><CalendarPlus size={17} /> Plan my studying</Link>
         ) : null}
      </Card>
   )
}

function NextUp ({ plan, session, task, subjectFullName }: NextTask) {
   const openTask = useOpenPlanTask(plan, session);
   return (
      <div className="tutor-next">
         <div className="box full dfb align-center" style={{ gap: "12px" }}>
            <i className="tutor-tick"><Check size={14} strokeWidth={3} /></i>
            <div className="box full">
               <div className="text-xs bold-600">{task.source.name}</div>
               <div className="text-xxxs grey-5">{taskLabel(task)} · {subjectFullName} · {formatTaskTime(task.minutes)}</div>
            </div>
         </div>
         <button className="xs pd-13 full accent-hover radius-20" onClick={() => openTask(task)}>{taskCta(task)} <ArrowRight size={16} /></button>
      </div>
   )
}

const toolIcons: Record<ToolCard["id"], LucideIcon> = { solve: Calculator, essay: FilePen, lab: FlaskConical, exam: ClipboardList };

/** Everything the tutor can do. */
export function ToolGrid ({ onPick }: { onPick: (tool: ToolCard) => void }) {
   return (
      <div className="tutor-tools">
         {toolCards.map(tool => {
            const Icon = toolIcons[tool.id];
            const [ink, soft] = tool.tone;
            return (
               <button key={tool.id} className="tutor-tool" onClick={() => onPick(tool)}>
                  <span className="tutor-tool-top">
                     <i className="tutor-chip big" style={{ color: ink, background: soft }}><Icon size={22} strokeWidth={2.2} /></i>
                     {tool.soon && <small style={{ color: ink, background: soft }}>Coming soon</small>}
                  </span>
                  <span>
                     <b className="text-xxs bold-600">{tool.name}</b>
                     <span className="text-t grey-5">{tool.sub}</span>
                  </span>
               </button>
            )
         })}
      </div>
   )
}

const SHORT = 5;
const MORE = 20;

/** Everything the tutor has done for them, written down day by day. */
export function TutorDiary ({ entries, now }: { entries: DiaryEntry[]; now: number }) {
   const router = useRouter();
   const [shown, setShown] = useState(SHORT);

   return (
      <div className="box full dfb column" style={{ gap: "12px" }}>
         <div className="text-m bold-700 full accent-color-gradient-dark-text">Your diary</div>
         <Card styles={{ ...HomePageCardStyles, padding: "16px 18px", maxWidth: "none" }}>
            {entries.length === 0 ? (
               <div className="text-xs grey-5">Your first page is empty. Anything we do together gets written down here.</div>
            ) : (
               <div className="tutor-days">
                  {diaryDays(entries.slice(0, shown), now).map(({ name, entries }) => (
                     <div key={name}>
                        <div className="text-t bold-600 accent-color">{name}</div>
                        {entries.map(entry => {
                           const Icon = toolIcons[entry.kind];
                           const [ink, soft] = toolOf(entry.kind).tone;
                           return (
                              <button key={entry.id} className="tutor-entry" onClick={() => router.push(`/grxnd-tutor/${encodeURIComponent(entry.id)}`)}>
                                 <i className="tutor-chip" style={{ color: ink, background: soft }}><Icon size={18} strokeWidth={2.2} /></i>
                                 <span className="tutor-entry-words">
                                    <b className="text-xxs bold-600">{entry.title}</b>
                                    <span className="text-t grey-5">{entryNames[entry.kind]}</span>
                                 </span>
                                 {entry.score !== null && <b className="text-xxs bold-700" style={{ color: entry.score >= 60 ? "#128a58" : "#d65f06" }}>{entry.score}%</b>}
                                 <ChevronRight size={17} />
                              </button>
                           )
                        })}
                     </div>
                  ))}
                  {entries.length > shown && <button className="tutor-more text-xxs bold-600 accent-color" onClick={() => setShown(shown + MORE)}>Show more</button>}
               </div>
            )}
         </Card>
      </div>
   )
}
