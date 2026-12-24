'use client'
import "@/styles/study-plan.css"
import "@/components/StudyPlanCard/StudyPlanCard.css"
import { StudyPlan, StudySession } from '@/types/global2'
import { userSubjectsFromQn } from '@/utils/backpack';
import { getPlanPageData } from '@/app/actions/study-plan';
import { useEffect, useState } from 'react';
import { Task } from '@/utils/buildStudySession';
import { GreenCheckIconBubble, HomePageCardStyles, SessionCompletedCardStyles, SubjectIconBubble, TopicTaskCardStyles } from '@/styles-extra/styles';
import { subjectCombinator } from "@/app/subject/[level]/[subjectName]/clientHelper";
import { fullSubjectBreakDown } from "@/utils/subjects";
import { ArrowRight, Dot, GraduationCap, Trash2, Upload } from "lucide-react";
import { pluralSuffixer } from "@/lib/str";
import { useStudyActivity } from "@/components/StudyActivity/StudyActivityContext";
import { useRouter } from "next/navigation";
import { FlashcardMakingLoader, NoteMakingLoader, QuizLoader } from "@/components/SubjectLoaders/SubjectLoaders";
import { FlashcardsIllustration, NotesIllustration, StudyPlanIllustration } from "@/components/StudyMethodIcons/StudyMethodIcons";
import AppWrapper from '@/components/AppWrapper/AppWrapper';
import LoadingPage from './loading';
import Card from '@/components/Card/Card';
import FormProgressRing from "@/components/FormProgressRing/FormProgressRing";
import Link from "next/link";
import Spacing from "@/components/Spacing/Spacing";
import BackpackBreadcrumb from "@/components/BackpackBreadcrumb/BackpackBreadcrumb";
import { FaCheck } from "react-icons/fa6";
import { compareDates } from "@/utils/date";
import { useModal } from "@/components/Modal/ModalContext";
import DeleteStudyPlan from "@/modal-forms/DeleteStudyPlan";

type StudyPlansPageProps = {
   studyPlan: StudyPlan | null;
   quizzes: QuizT[];
   notes: Note[];
}

type StudyPlanOverview = {
   studyPlan: StudyPlan | null;
   session: StudySession | null;
   daysToExam: number | null;
   completed: number;
   total: number;
   isScheduledToday: boolean;
   progressScore: number | null;
   nextTask: Task | null;
   remainingMinutes: number;
}

const taskTypeIconsSize = 80;
const taskTypeIcons: Record<Task['type'], React.JSX.Element> = {
   quiz: <QuizLoader size={taskTypeIconsSize} />,
   notes: <NoteMakingLoader size={taskTypeIconsSize} />,
   flashcards: <FlashcardMakingLoader size={taskTypeIconsSize} />,
}
const quizAverageNeeded: Record<"a"|"b"|"c", number> = { a: 80, b: 70, c: 60 };

function urlTaskType (type: "quiz" | "notes" | "flashcards") {
   const urls = { notes: "/note", quiz: "/start-quiz", flashcards: "/flashcards" }
   return urls[type];
}

function completionMessage (subject: string, containsQuiz: boolean) {
   const messages = [
      "Today's session is complete. You're all set.",
      "You made time to study today. That counts.",
      "That's a wrap. Give your brain a breather.",
      "Study goal for today? Done.",
      "Session complete. Take a look at how you did.",
      "Session complete. Your quiz results show what to revisit.",
      `That's today's ${subject} session done. Nice work.`
   ]
   const messageIndex = parseInt(new Date().toLocaleDateString().split('/')[0]) % 7;
   return messages[messageIndex];
}

export default function StudyPlanPage ({ studyPlan, quizzes, notes }: StudyPlansPageProps) {
   const router = useRouter();
   const { startActivity } = useStudyActivity();
   const { showModal } = useModal();
   const [studyPlanOverview, setStudyPlanOverview] = useState<StudyPlanOverview | null>(null);

   const format = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" });
   const today = format.format(new Date());

   async function loadData () {
      const userSubjects = userSubjectsFromQn(quizzes, notes);
      const data = await getPlanPageData(studyPlan?.planId!, today, async (plan) => {
         const normalise = (value: string) => value.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
         const subjectName = plan.subjectInformation?.trim() ?? "";
         const subjectKey = normalise(subjectName);
   
         const rows: any[] = (Object.entries(userSubjects).find(
            ([name]) => normalise(name) === subjectKey
         )?.[1] as any[]) ?? [];
   
         const sources = rows.flatMap(row =>
            Object.keys(row).map(title => ({
               id: `${subjectKey}/${normalise(title)}`,
               name: title.trim(),
            }))
         );
   
         return { subjectName, userSubjects, sources };
      });
      setStudyPlanOverview(data);
   }

   useEffect(() => { loadData() }, []);

   if (studyPlanOverview == null) return <LoadingPage />;

   const tasks = studyPlanOverview.session?.tasks ?? [];
   const { completed, total } = studyPlanOverview;

   const labels = { notes: "Review notes", quiz: "Take a quiz", flashcards: "Practise flashcards" };
   const ctaLabels = { notes: "Review Notes", quiz: "Start quiz", flashcards: "Start flashcards" };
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
   
   function formatTaskTime (timeMinutes: number) {
      return timeMinutes > 59
         ? `${parseInt(`${Math.floor(timeMinutes/60)}`)} hour(s)`
         : `${timeMinutes} ${pluralSuffixer('min', timeMinutes, 's')}`
   }

   function currentPlan () {
		const unDoneTasks = studyPlanOverview?.session?.tasks.filter(t => !t.done) ?? [];
		if (unDoneTasks.length > 1) {
			return { taskNow: unDoneTasks[0], nextTask: unDoneTasks[1] }
		} else if (unDoneTasks.length == 1) {
			return { taskNow: unDoneTasks[0], nextTask: null }
		} else {
			return { taskNow: null, nextTask: null }
		}
	}

   function openStudyPlanAction (taskType: "quiz" | "notes" | "flashcards", topicTask: Task) {
      const subjectFullBd = fullSubjectBreakDown(studyPlan?.subjectInformation!);
      const subjectInfo = subjectCombinator(subjectFullBd.subject, subjectFullBd.subjectLevel);
      const noteId = subjectInfo.isDefaultSubject ? undefined : topicTask.source.id;
      
      startActivity({
         planTask: {
            planId: studyPlan?.planId,
            sessionId: studyPlanOverview?.session?.id!,
            taskId: topicTask.id!,
            studyDay: studyPlanOverview?.session?.day!
         },
         noteid: noteId ?? '',
         subjectInformation: subjectInfo.subjectFullName,
         topic: subjectInfo.isDefaultSubject ? topicTask.source.name : '',
         type: taskType
      })
      
      const noteIdUrl = noteId ? `?noteId=${currentPlan().taskNow?.source.id}` : '';
      const taskTypeUrl = urlTaskType(currentPlan().taskNow?.type!);
      const url = (taskType == "notes")
         ? noteId ? `${subjectInfo.subjectPageUrl}${taskTypeUrl}/${noteId}` : `${subjectInfo.subjectPageUrl}/make-note`
         : `${subjectInfo.subjectPageUrl}${taskTypeUrl}${noteIdUrl}`
      
      router.push(url);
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
            </div>

            {studyPlanOverview.session && (
               <div className="box full pd-1 mw-600">
                  {(studyPlanOverview?.session?.status !== "completed" && studyPlanOverview.session) ? (
                     <div className="study-plan-page-up-next-card-container">
                        <div className="study-plan-page-up-next-card">
                           <div className="study-plan-page-up-next-card-icon">
                              {taskTypeIcons[currentPlan().taskNow?.type!]}
                           </div>
                           <div className="study-plan-page-up-next-card-info">
                              <div className="text-xxxs full grey-5">Up Next for {formatTaskTime(currentPlan().taskNow?.minutes!)}</div>
                              <div className="text-s full bold-600">{labels[currentPlan().taskNow?.type!]}</div>
                              <div className="text-xxs full">{currentPlan().taskNow?.source.name}</div>
                           </div>
                        </div>
                        <div className="box full">
                           <button 
                              className="xs pd-13 full accent-hover radius-20"
                              onClick={() => openStudyPlanAction(currentPlan().taskNow?.type!, currentPlan().taskNow!)}
                           >
                              {ctaLabels[currentPlan().taskNow?.type!]} <ArrowRight size={16} />
                           </button>
                        </div>
                     </div>
                  ) : (
                     <Card styles={SessionCompletedCardStyles}>
                        <div className="box full dfb column gap-10">
                           <div style={GreenCheckIconBubble}>
                              <FaCheck size={20} strokeWidth={30} />
                           </div>
                           <div className="box full"> 
                              <div className="text-ml full bold-600">All Tasks Completed</div>
                              <div className="text-xs full">
                                 {completionMessage(subjectInfo.subject, studyPlanOverview.session?.tasks.some(t => t.type == "quiz")!)}
                              </div>
                              {(studyPlanOverview.session?.startedAt && studyPlanOverview.session.completedAt) && (<>
                                 {compareDates(studyPlanOverview.session.startedAt, studyPlanOverview.session.completedAt, "date-eq") && (
                                    <div className="text-s"><b className="accent-color">+50 points</b>, for finishing on the day!</div>
                                 )}
                              </>)}
                           </div>
                        </div>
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
               </div>

               <div className="box full dfb column gap-15">
                  {cleanTasks().map(topicTasks => (
                     <Card key={topicTasks.id} styles={TopicTaskCardStyles}>
                        <div className="box full">
                           <div className="text-s bold-600 full">{topicTasks.topic}</div>
                           <div className="box full pd-1 dfb column gap-10">
                              {topicTasks.tasks.map((task: Task, index: number) => (

                                 <div key={index} className="box full dfb align-center gap-5 study-plan-page-task-box break-word">
                                    {task.done ? (<>
                                       <TaskCompletionMessage task={task} targetGrade={studyPlan?.targetGrade! as any} subjectInfo={subjectInfo} />
                                    </>) : (<>
                                       <div className="task-checkbox" />
                                       <div className="text-xs full dfb align-center" style={{ wordBreak: "break-word" }}>
                                          {labels[task.type]} <Dot size={17} /> {formatTaskTime(task.minutes!)}
                                       </div>
                                    </>)}
                                 </div>

                              ))}
                           </div>
                        </div>
                     </Card>
                  ))}
               </div>
            </>) : (
               <div className="box full dfb column pd-1">
                  {!studyPlanOverview.isScheduledToday ? (<>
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
            <Spacing size={4} />
         </div>
      </AppWrapper>
   )
}

function TaskCompletionMessage ({ task, targetGrade, subjectInfo }: { task: Task, targetGrade: "a"|"b"|"c", subjectInfo: any }) {
   const illustrationSize = 40;

   return (<>
      {task.type == "notes" ? (
         <div className="box full dfb column gap-2">
            <NotesIllustration size={illustrationSize} />
            <div className="box full">
               <div className="text-s fit bold-600">Note Complete</div>
               <Link href={`${subjectInfo.subjectPageUrl}/note/${task.resourceId}`} className="box fit">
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
               <Link href={`${subjectInfo.subjectPageUrl}`} className="box fit">
                  <div className="text-xxs fit bold-500 accent-color visible-link">View Flashcards</div>
               </Link>
            </div>
         </div>
      ) : (
         <div className="box full dfb column gap-2">
            <div className="text-l fit bold-700 accent-color">{task.score}%</div>
            <div className="box full">
               <div className="text-xxs fit grey-5">on Quiz</div>
               <div className="text-s fit bold-600">
                  {(task.score ?? 0) >= quizAverageNeeded[targetGrade] ? "Target met" : "Review missed answers"}
               </div>
               <Link href={`${subjectInfo.subjectPageUrl}/saved-quiz/${task.resourceId}`} className="box fit">
                  <div className="text-xxs fit bold-500 accent-color visible-link">View Answers</div>
               </Link>
            </div>
         </div>
      )}
   </>)
}