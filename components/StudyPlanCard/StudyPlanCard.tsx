'use client'
import "./StudyPlanCard.css"
import { useEffect, useState } from "react";
import { ArrowRight, Dot, GraduationCap } from "lucide-react";
import { Task } from "@/utils/buildStudySession";
import { StudyPlan, StudySession } from "@/types/global2";
import { subjectCombinator } from "@/app/subject/[level]/[subjectName]/clientHelper";
import { fullSubjectBreakDown } from "@/utils/subjects";
import { SubjectIconBubble } from "@/styles-extra/styles";
import { pluralSuffixer } from "@/lib/str";
import { FlashcardMakingLoader, NoteMakingLoader, QuizLoader } from "../SubjectLoaders/SubjectLoaders";
import { isStudyDay, pastExamDay } from "@/utils/studyPlan";
import { deactivateStudyPlan } from "@/app/actions/study-plan";
import { useStudyActivity } from "../StudyActivity/StudyActivityContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { awardPointsForCompletedSessions } from "@/app/actions/record-study-plan";

type StudyPlanCardProps = {
	plan: StudyPlan;
	session: StudySession | null;
};

const labels = { notes: "Review notes", quiz: "Take a quiz", flashcards: "Practise flashcards" };
const ctaLabels = { notes: "Review Notes", quiz: "Start quiz", flashcards: "Start flashcards" };

const taskTypeIconsSize = 80;
const taskTypeIcons: Record<Task['type'], React.JSX.Element> = {
	quiz: <QuizLoader size={taskTypeIconsSize} />,
	notes: <NoteMakingLoader size={taskTypeIconsSize} />,
	flashcards: <FlashcardMakingLoader size={taskTypeIconsSize} />,
}

function urlTaskType (type: "quiz" | "notes" | "flashcards") {
	const urls = { notes: "/note", quiz: "/start-quiz", flashcards: "/flashcards" }
	return urls[type];
}

export default function StudyPlanCard ({ plan, session }: StudyPlanCardProps) {
	const timeZone = "Europe/London";
	const router = useRouter();
	const [today, setToday] = useState("");
	const { startActivity } = useStudyActivity();

	async function handleAwardPoints (session: StudySession) {
		await awardPointsForCompletedSessions(session.id, session.planId);
	}
	
	async function handleDeactivateStudyPlan () {
		await deactivateStudyPlan(plan.planId, plan.examDate!);
	}

	useEffect(() => {
		const format = new Intl.DateTimeFormat("sv-SE", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
		const update = () => setToday(format.format(new Date()));
		update();
		const timer = window.setInterval(update, 60_000);
		return () => window.clearInterval(timer);
	}, [timeZone]);

	useEffect(() => {
		if (pastExamDay(plan, today)) handleDeactivateStudyPlan();
		if (session?.status === "completed" && !session.extraPointsAwarded) handleAwardPoints(session);
	}, [plan, session])

	if (!isStudyDay(plan, today)) return null;
	if (!session) return null;
	if (session.status == "completed") return null;
	if (!session.tasks.some(t => !t.done)) return null;
	if (session && (session.planId !== plan.planId || session.day !== today)) {
		return null;
	}
	
	const href = "/study-plans/" + encodeURIComponent(plan.planId);
	const daysLeft = plan.examDate ? (Date.parse(plan.examDate) - Date.parse(today)) / 86400000 : null;

	function currentPlan () {
		const unDoneTasks = session?.tasks.filter(t => !t.done) ?? [];
		if (unDoneTasks.length > 1) {
			return { taskNow: unDoneTasks[0], nextTask: unDoneTasks[1] }
		} else if (unDoneTasks.length == 1) {
			return { taskNow: unDoneTasks[0], nextTask: null }
		} else {
			return { taskNow: null, nextTask: null }
		}
	}

	function formatTaskTime (timeMinutes: number) {
		return timeMinutes > 59
			? `${parseInt(`${Math.floor(timeMinutes/60)}`)} hour(s)`
			: `${timeMinutes} ${pluralSuffixer('min', timeMinutes, 's')}`
	}

	
	const subjectBreakdown = fullSubjectBreakDown(plan.subjectInformation!);
	const subjectInfo = subjectCombinator(subjectBreakdown.subject, subjectBreakdown.subjectLevel);
	const studyPlanCardInfo = {
		subjectInfo,
		studyPlanComplete: (session.tasks.filter(t => t.done).length / session.tasks.length) * 100,
	}

	function openStudyPlanAction (taskType: "quiz" | "notes" | "flashcards", topicTask: Task) {
		const subjectFullBd = fullSubjectBreakDown(plan.subjectInformation!);
		const subjectInfo = subjectCombinator(subjectFullBd.subject, subjectFullBd.subjectLevel);
		const noteId = subjectInfo.isDefaultSubject ? undefined : topicTask.source.id;
		
		startActivity({
			planTask: {
				planId: plan.planId,
				sessionId: session?.id!,
				taskId: topicTask.id!,
				studyDay: session?.day!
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

	return (
		<div className="study-plan-card">
			<div className="box full dfb gap-15 mt-05">
				<div className="study-plan-card-icon">
					<div style={{ ...SubjectIconBubble, background: studyPlanCardInfo.subjectInfo.subjectPastelColor }}>
						{(!studyPlanCardInfo.subjectInfo.isDefaultSubject) ? <GraduationCap size={20} /> : studyPlanCardInfo.subjectInfo.subjectIcon}
					</div>
				</div>
				<div className="box full dfb column">
					<div className="text-m full bold-700 accent-color-gradient-dark-text line-height-12">
						<Link href={href} className="box fit">{studyPlanCardInfo.subjectInfo.subjectFullName}</Link>
					</div>
					<div className="text-xxs full mt-05">
						{(daysLeft !== null) && (<>
							{daysLeft === 1 ? "Exam tomorrow" : `Exam in ${daysLeft} days`}
						</>)}
					</div>
				</div>
			</div>

			<div className="box full mt-1">
				<div className="study-plan-up-next-card-container">
					<div className="study-plan-up-next-card">
						<div className="study-plan-up-next-card-icon">
							{taskTypeIcons[currentPlan().taskNow?.type!]}
						</div>
						<div className="study-plan-up-next-card-info">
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

				{(session.tasks.length > 1) && (
					<div className="box full mt-2 pdx-05">
						<div className="text-xxs bold-700 full">After This</div>
						<div className="text-xs full bold-500">{currentPlan().nextTask?.source.name}</div>
						<div className="text-xxxs full grey-5 dfb wrap align-center" style={{ wordBreak: "break-word" }}>
							{labels[currentPlan().taskNow?.type!]} <Dot size={18} /> {formatTaskTime(currentPlan().taskNow?.minutes!)}
						</div>

						<div className="box full pd-1">
							<Link href={href} className="box full">
								<div className="text-xs fit visible-link bold-600 accent-color dfb align-center gap-3">
									View all {session.tasks.length} {pluralSuffixer('task', session.tasks.length, 's')} <ArrowRight size={16} />
								</div>
							</Link>
						</div>
					</div>
				)}
			</div>
		</div>
	)
}
