'use client'
import "./StudyPlanCard.css"
import { useEffect, useState } from "react";
import { ArrowRight, Dot, GraduationCap } from "lucide-react";
import { StudyPlan, StudySession } from "@/types/global2";
import { subjectCombinator } from "@/app/subject/[level]/[subjectName]/clientHelper";
import { fullSubjectBreakDown } from "@/utils/subjects";
import { SubjectIconBubble } from "@/styles-extra/styles";
import { pluralSuffixer } from "@/lib/str";
import { passMarkFor, sessionProgress } from "@/utils/studyEngine";
import { formatTaskTime, taskCta, taskHint, taskIcons, taskLabel } from "../StudyPlanTask/StudyPlanTask";
import { isStudyDay, pastExamDay } from "@/utils/studyPlan";
import { deactivateStudyPlan } from "@/app/actions/study-plan";
import { useOpenPlanTask } from "../StudyActivity/usePlanTask";
import Link from "next/link";
import TodayCard from "./TodayCard";
import { NEW_HOME } from "@/lib/newHome";
import { awardPointsForCompletedSessions } from "@/app/actions/record-study-plan";

type StudyPlanCardProps = {
	plan: StudyPlan;
	session: StudySession | null;
};

export default function StudyPlanCard ({ plan, session }: StudyPlanCardProps) {
	const timeZone = "Europe/London";
	const [today, setToday] = useState("");
	const openTask = useOpenPlanTask(plan, session);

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
		if (today && pastExamDay(plan, today)) handleDeactivateStudyPlan();
	}, [plan.planId, plan.examDate, today])

	useEffect(() => {
		if (session?.status === "completed" && !session.extraPointsAwarded) handleAwardPoints(session);
	}, [plan, session])

	if (!isStudyDay(plan, today)) return null;
	if (!session) return null;
	if (session.status == "completed") return null;
	const [taskNow, nextTask] = sessionProgress(session.tasks).open;
	if (!taskNow) return null;
	if (session && (session.planId !== plan.planId || session.day !== today)) {
		return null;
	}
	
	const href = "/study-plans/" + encodeURIComponent(plan.planId);
	const daysLeft = plan.examDate ? (Date.parse(plan.examDate) - Date.parse(today)) / 86400000 : null;

	const subjectBreakdown = fullSubjectBreakDown(plan.subjectInformation!);
	const subjectInfo = subjectCombinator(subjectBreakdown.subject, subjectBreakdown.subjectLevel);
	const studyPlanCardInfo = {
		subjectInfo,
	}

	const hint = taskHint(taskNow, passMarkFor(plan.targetGrade));

	if (NEW_HOME) return (
		<TodayCard
			subject={subjectInfo} tasks={session.tasks} daysLeft={daysLeft}
			passMark={passMarkFor(plan.targetGrade)} planUrl={href} onOpen={openTask}
		/>
	)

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
							{taskIcons[taskNow.type]}
						</div>
						<div className="study-plan-up-next-card-info">
							<div className="text-xxxs full grey-5">Up Next for {formatTaskTime(taskNow.minutes)}</div>
							<div className="text-s full bold-600">{taskLabel(taskNow)}</div>
							<div className="text-xxs full">{taskNow.source.name}</div>
							{hint && <div className="text-xxxs full grey-5 mt-05">{hint}</div>}
						</div>
					</div>
					<div className="box full">
						<button 
							className="xs pd-13 full accent-hover radius-20"
							onClick={() => openTask(taskNow)}
						>
							{taskCta(taskNow)} <ArrowRight size={16} />
						</button>
					</div>
				</div>

				{(session.tasks.length > 1) && (
					<div className="box full mt-2 pdx-05">
						{nextTask && (<>
							<div className="text-xxs bold-700 full">After This</div>
							<div className="text-xs full bold-500">{nextTask.source.name}</div>
							<div className="text-xxxs full grey-5 dfb wrap align-center" style={{ wordBreak: "break-word" }}>
								{taskLabel(nextTask)} <Dot size={18} /> {formatTaskTime(nextTask.minutes)}
							</div>
						</>)}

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
