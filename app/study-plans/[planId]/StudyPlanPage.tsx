'use client'
import "@/styles/study-plan.css"
import "@/components/StudyPlanCard/StudyPlanCard.css"
import { useState } from "react";
import { StudyPlan } from '@/types/global2'
import { GreenCheckIconBubble, HomePageCardStyles, SessionCompletedCardStyles, SubjectIconBubble, TopicTaskCardStyles } from '@/styles-extra/styles';
import { subjectCombinator } from "@/app/subject/[level]/[subjectName]/clientHelper";
import { fullSubjectBreakDown } from "@/utils/subjects";
import { ArrowRight, ChevronRight, Dot, GraduationCap, Pencil, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { trackPlanActivity } from "@/app/actions/record-study-plan";
import { useOpenPlanTask } from "@/components/StudyActivity/usePlanTask";
import { formatTaskTime, taskCta, taskHint, taskIcons, taskLabel } from "@/components/StudyPlanTask/StudyPlanTask";
import TopicList from "@/components/TopicList/TopicList";
import { useRouter } from "next/navigation";
import { FlashcardsIllustration, NotesIllustration, StudyPlanIllustration } from "@/components/StudyMethodIcons/StudyMethodIcons";
import AppWrapper from '@/components/AppWrapper/AppWrapper';
import LoadingPage from './loading';
import Card from '@/components/Card/Card';
import FormProgressRing from "@/components/FormProgressRing/FormProgressRing";
import Link from "next/link";
import Spacing from "@/components/Spacing/Spacing";
import BackpackBreadcrumb from "@/components/BackpackBreadcrumb/BackpackBreadcrumb";
import { FaCheck } from "react-icons/fa6";
import { compareDates, formatDuration } from "@/utils/date";
import { formatStudyDays } from "@/utils/studyPlan";
import { gradeOf, sessionProgress } from "@/utils/studyEngine";
import type { PlanOverview } from "@/lib/planPage";
import { useModal } from "@/components/Modal/ModalContext";
import DeleteStudyPlan from "@/modal-forms/DeleteStudyPlan";
import ExamProgressCard from "@/components/ExamProgress/ExamProgress";
import type { ExamProgress } from "@/lib/examProgress";

type StudyPlansPageProps = {
   studyPlan: StudyPlan | null;
   studyPlanOverview: PlanOverview | null;
   /** Null without an exam to come. */
   examProgress: ExamProgress | null;
}

// today is YYYY-MM-DD. The server and the browser can write dates differently, so don't use toLocaleDateString here.
function completionMessage (subject: string, today: string) {
   const messages = [
      "Today's session is complete. You're all set.",
      "You made time to study today. That counts.",
      "That's a wrap. Give your brain a breather.",
      "Study goal for today? Done.",
      "Session complete. Take a look at how you did.",
      "Session complete. Your quiz results show what to revisit.",
      `That's today's ${subject} session done. Nice work.`
   ]
   const messageIndex = parseInt(today.split('-')[2]) % 7;
   return messages[messageIndex];
}

export default function StudyPlanPage ({ studyPlan, studyPlanOverview, examProgress }: StudyPlansPageProps) {
   const router = useRouter();
   const { showModal } = useModal();
   const openTask = useOpenPlanTask(
      { planId: studyPlan?.planId ?? "", subjectInformation: studyPlan?.subjectInformation ?? "" }, studyPlanOverview?.session ?? null,
   );
   const [skipping, setSkipping] = useState(false);

   const format = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" });
   const today = format.format(new Date());

   if (studyPlanOverview == null) return <LoadingPage />;

   const { session, completed, total, passMark, encouragement, changes, topics } = studyPlanOverview;
   const tasks = session?.tasks ?? [];
   const taskNow = sessionProgress(tasks).open[0] ?? null;
   const target = gradeOf(studyPlan?.targetGrade);
   const fullSubInfo = fullSubjectBreakDown(studyPlan?.subjectInformation!);
   const subjectInfo = subjectCombinator(fullSubInfo.subject, fullSubInfo.subjectLevel);

	const daysToExam = studyPlan?.examDate ? (Date.parse(studyPlan?.examDate) - Date.parse(today)) / 86400000 : null;
   const examLabel =
      daysToExam === null ? "No exam date set" :
      daysToExam < 0 ? "Exam date has passed" :
      daysToExam === 0 ? "Exam today" :
      daysToExam === 1 ? "Exam tomorrow" :
      `Exam in ${daysToExam} days`;

   function cleanTasks () {
      const reducedTasks = tasks.reduce((agg: any, task) => {
         const taskTopic = task.source.name;
         if (!agg[taskTopic]) {
            agg[taskTopic] = [ task ];
            return agg;
         }
         agg[taskTopic].push(task)
         return agg;
      }, {});
      const topics = Object.keys(reducedTasks);
      return topics.map((topic, index) => ({
         id: index,
         topic: topic,
         tasks: reducedTasks[topic]
      }))
   }
   
   async function handleSkip (task: StudyTask) {
      if (skipping || !session || !studyPlan) return;
      setSkipping(true);
      const skipped = await trackPlanActivity({
         subjectInformation: studyPlan.subjectInformation!, planId: studyPlan.planId, day: session.day,
         sessionId: session.id, taskId: task.id, sourceId: task.source.id, type: task.type,
         resourceId: null, event: { kind: "skip" },
      }).catch(() => null);
      if (!skipped) toast.error("Couldn't skip that. Please try again");
      router.refresh();
      setSkipping(false);
   }

   function handleDeleteStudyPlan () {
      showModal({
         content: <DeleteStudyPlan
            planId={studyPlan?.planId!}
            subjectName={studyPlan?.subjectInformation ?? ""}
            onDeleted={() => router.replace("/home")}
         />
      })
   }

   return (
      <AppWrapper>
         <div className="box full dfb align-center gap-10">
            <BackpackBreadcrumb links={[ { label: <><StudyPlanIllustration size={30} /> Your Study Plans</>, link: "/study-plans" } ]} />
            <div className="box fit dfb align-center justify-end">
               <button className="xxxs pd-11 pdx-2 outline-black no-shadow radius-20" onClick={handleDeleteStudyPlan}>
                  <Trash2 size={17} color="#e42d2d" /> Delete
               </button>
            </div>
         </div>

         <div className="box full pd-1">
            <div className="box full dfb column pd-05 gap-5">
               <div style={{ ...SubjectIconBubble, background: subjectInfo.subjectPastelColor }}>
                  {(!subjectInfo.isDefaultSubject) ? <GraduationCap size={20} /> : subjectInfo.subjectIcon}
               </div>
               <div className="text-xxs full">Study Plan</div>
               <div className="text-xl bold-700 full line-height-12 no-trans accent-color-gradient-dark-text">
                  {studyPlan?.subjectInformation}
               </div>
               <div className="text-s full">{examLabel}</div>
               {studyPlan && (
                  <div className="box full dfb wrap align-center gap-10 mt-05">
                     <div className="text-xs fit grey-5">
                        {target ? `Aiming for ${target === "A" ? "an" : "a"} ${target} · ` : ""}{formatStudyDays(studyPlan.days)} · {formatDuration(studyPlan.minutes)}
                     </div>
                     <Link className="box fit" href={`/study-plans/${encodeURIComponent(studyPlan.planId)}/edit`}>
                        <button className="xxxs pd-1 pdx-15 outline-black no-shadow radius-20">
                           <Pencil size={15} /> Edit
                        </button>
                     </Link>
                  </div>
               )}
            </div>

            {(studyPlan && examProgress) && (
               <div className="box full pd-1 mw-600">
                  <ExamProgressCard
                     progress={examProgress}
                     subjectName={subjectInfo.subjectFullName}
                     targetGrade={studyPlan.targetGrade}
                     daysToExam={daysToExam}
                  />
               </div>
            )}

            {encouragement && (
               <div className="box full pd-05 mw-600">
                  <div className="study-plan-encouragement">
                     <div className="text-xs full bold-600">{encouragement.title}</div>
                     <div className="text-xxs full">{encouragement.text}</div>
                  </div>
               </div>
            )}

            {session && (
               <div className="box full pd-1 mw-600">
                  {session.status === "completed" ? (
                     <Card styles={SessionCompletedCardStyles}>
                        <div className="box full dfb column gap-10">
                           <div style={GreenCheckIconBubble}>
                              <FaCheck size={20} strokeWidth={30} />
                           </div>
                           <div className="box full"> 
                              <div className="text-ml full bold-600">Session Complete</div>
                              <div className="text-xs full">
                                 {completionMessage(subjectInfo.subject, today)}
                              </div>
                              {(session.startedAt && session.completedAt) && (<>
                                 {compareDates(session.startedAt, session.completedAt, "date-eq") && (
                                    <div className="text-s"><b className="accent-color">+50 points</b>, for finishing on the day!</div>
                                 )}
                              </>)}
                           </div>
                        </div>
                     </Card>
                  ) : taskNow ? (
                     <div className="study-plan-page-up-next-card-container">
                        <div className="study-plan-page-up-next-card">
                           <div className="study-plan-page-up-next-card-icon">
                              {taskIcons[taskNow.type]}
                           </div>
                           <div className="study-plan-page-up-next-card-info">
                              <div className="text-xxxs full grey-5">Up Next for {formatTaskTime(taskNow.minutes)}</div>
                              <div className="text-s full bold-600">{taskLabel(taskNow)}</div>
                              <div className="text-xxs full">{taskNow.source.name}</div>
                              {taskHint(taskNow, passMark) && <div className="text-xxxs full grey-5 mt-05">{taskHint(taskNow, passMark)}</div>}
                           </div>
                        </div>
                        <div className="box full">
                           <button className="xs pd-13 full accent-hover radius-20" onClick={() => openTask(taskNow)}>
                              {taskCta(taskNow)} <ArrowRight size={16} />
                           </button>
                        </div>
                        <button className="study-plan-skip text-xxxs" disabled={skipping} onClick={() => handleSkip(taskNow)}>
                           {taskNow.attempts ? "Move on for now" : "Skip this"}
                        </button>
                     </div>
                  ) : (
                     <Card styles={SessionCompletedCardStyles}>
                        <div className="text-ml full bold-600">That&apos;s today covered</div>
                        <div className="text-xs full">What you didn&apos;t finish will come back in another session. You can still go back to it below.</div>
                     </Card>
                  )}
               </div>
            )}

            <Spacing />

            {tasks.length > 0 ? (<>
               <div className="box full pd-1">
                  <div className="text-ml full bold-600">Today's Tasks</div>
                  <div className="box full dfb align-center gap-10 pd-05">
                     <FormProgressRing
                        step={completed}
                        totalSteps={total}
                        noLabel
                     />
                     <div className="text-xs full bold-500">
                        {completed} of {total} done
                     </div>
                  </div>
                  {changes.map(change => (
                     <div key={change.kind} className="text-xxs full grey-5 line-height-14 mt-05 mw-600">
                        {change.message}{" "}
                        {change.kind === "more_time" && (
                           <Link className="accent-color visible-link" href={`/study-plans/${encodeURIComponent(studyPlan!.planId)}/edit`}>Change schedule</Link>
                        )}
                     </div>
                  ))}
               </div>

               <div className="box full dfb column gap-15">
                  {cleanTasks().map(topicTasks => (
                     <Card key={topicTasks.id} styles={TopicTaskCardStyles}>
                        <div className="box full">
                           <div className="text-s bold-600 full">{topicTasks.topic}</div>
                           <div className="box full pd-1 dfb column gap-10">
                              {topicTasks.tasks.map((task: StudyTask) => (
                                 <TaskRow key={task.id} task={task} passMark={passMark} subjectPageUrl={subjectInfo.subjectPageUrl} onOpen={() => openTask(task)} />
                              ))}
                           </div>
                        </div>
                     </Card>
                  ))}
               </div>
            </>) : (
               <div className="box full dfb column pd-1">
                  {daysToExam === 0 ? (
                     <div className="text-sm full bold-500">It&apos;s exam day. Good luck, you&apos;ve got this 🍀</div>
                  ) : !studyPlanOverview.isScheduledToday ? (<>
                     <div className="text-sm full bold-500">
                        No {subjectInfo.subjectFullName} session scheduled for today
                     </div>
                  </>) : (<>
                     <div className="box full dfb column gap-15">
                        <div className="text-sm full bold-500">
                           Add a lecture or study material to prepare your session.
                        </div>
                        <Link className="box full mw-500" href={`${subjectInfo.subjectPageUrl}/make-note`}>
                           <button className="xs pd-15 full mw-500 accent-hover radius-20">
                              <Upload size={18} /> Add Material
                           </button>
                        </Link>
                     </div>
                  </>)}
               </div>
            )}
            {topics.length > 0 && (
               <div className="box full pd-2 mw-600">
                  <button
                     className="study-plan-topics-row"
                     onClick={() => showModal({ content: <TopicList topics={topics} passMark={passMark} /> })}
                  >
                     <span className="box full dfb column">
                        <span className="text-xs full bold-600 text-left">Your Topics</span>
                        <span className="text-xxs full grey-5 text-left">{topics.filter(topic => topic.onTarget).length} of {topics.length} on target</span>
                     </span>
                     <ChevronRight size={18} />
                  </button>
               </div>
            )}
            <Spacing size={4} />
         </div>
      </AppWrapper>
   )
}

function TaskRow ({ task, passMark, subjectPageUrl, onOpen }: { task: StudyTask, passMark: number, subjectPageUrl: string, onOpen: () => void }) {
   if (task.done) {
      return (
         <div className="box full dfb align-center gap-5 study-plan-page-task-box break-word">
            <TaskCompletionMessage task={task} passMark={passMark} subjectPageUrl={subjectPageUrl} />
         </div>
      )
   }

   const isTest = task.type === "quiz" || task.type === "fitb";
   const note = task.attempts ? `${task.score}% so far, needs ${passMark}%`
      : !task.skipped ? null
      : isTest ? "Moved on, tap to go back to it" : "Skipped";
   return (
      <button className="study-plan-page-task-box study-plan-page-task-btn break-word" onClick={onOpen}>
         <span className="task-checkbox" style={task.skipped ? { opacity: 0.35 } : undefined} />
         <span className="box full dfb column">
            <span className="text-xs full dfb align-center wrap" style={task.skipped ? { opacity: 0.6 } : undefined}>
               {taskLabel(task)} <Dot size={17} /> {formatTaskTime(task.minutes)}
            </span>
            {note && <span className="text-xxxs full text-left grey-5">{note}</span>}
         </span>
         <ChevronRight size={18} style={{ flexShrink: 0, opacity: 0.5 }} />
      </button>
   )
}

function doneTest (task: StudyTask, passMark: number) {
   if (task.purpose === "check") return "We'll plan around this";
   return (task.score ?? 0) >= passMark ? "Target met" : "Review missed answers";
}

function TaskCompletionMessage ({ task, passMark, subjectPageUrl }: { task: StudyTask, passMark: number, subjectPageUrl: string }) {
   const illustrationSize = 40;

   return (<>
      {task.type == "notes" ? (
         <div className="box full dfb column gap-2">
            <NotesIllustration size={illustrationSize} />
            <div className="box full">
               <div className="text-s fit bold-600">Note Complete</div>
               <Link href={`${subjectPageUrl}/note/${task.resourceId}`} className="box fit">
                  <div className="text-xxs fit bold-500 accent-color visible-link">
                     View Note
                  </div>
               </Link>
            </div>
         </div>
      ) : (task.type == "flashcards") ? (
         <div className="box full dfb column gap-2">
            <FlashcardsIllustration size={illustrationSize} />
            <div className="box full">
               <div className="text-s fit bold-600">Practice Done</div>
               <Link href={`${subjectPageUrl}`} className="box fit">
                  <div className="text-xxs fit bold-500 accent-color visible-link">View Flashcards</div>
               </Link>
            </div>
         </div>
      ) : (
         <div className="box full dfb column gap-2">
            <div className="text-l fit bold-700 accent-color">{task.score}%</div>
            <div className="box full">
               <div className="text-xxs fit grey-5">on {task.type === "fitb" ? "Fill in the Blanks" : taskLabel(task).replace("Take a quiz", "Quiz")}</div>
               <div className="text-s fit bold-600">{doneTest(task, passMark)}</div>
               {task.resourceId && (
                  <Link href={`${subjectPageUrl}/saved-quiz/${task.resourceId}`} className="box fit">
                     <div className="text-xxs fit bold-500 accent-color visible-link">View Answers</div>
                  </Link>
               )}
            </div>
         </div>
      )}
   </>)
}
