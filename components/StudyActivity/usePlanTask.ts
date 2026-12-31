"use client"
import { useRouter } from "next/navigation";
import { trackPlanActivity } from "@/app/actions/record-study-plan";
import { subjectCombinator } from "@/app/subject/[level]/[subjectName]/clientHelper";
import type { StudyTaskEvent } from "@/lib/recordStudyTask";
import type { StudyPlan, StudySession } from "@/types/global2";
import { getToday } from "@/utils/date";
import { topicKey } from "@/utils/studyEngine";
import { fullSubjectBreakDown } from "@/utils/subjects";
import { useStudyActivity } from "./StudyActivityContext";

/** A curriculum topic's id in study plans. */
export const topicSourceId = (subjectFullName: string, topic: string) => `${topicKey(subjectFullName)}/${topicKey(topic)}`;

const taskPages: Record<StudyTask["type"], string> = {
   notes: "/note", quiz: "/start-quiz", flashcards: "/flashcards", fitb: "/fill-in-the-blank",
};

/** Opens a study plan task on the page that does it. */
export function useOpenPlanTask (plan: Pick<StudyPlan, "planId" | "subjectInformation">, session: Pick<StudySession, "id" | "day"> | null) {
   const router = useRouter();
   const { startActivity } = useStudyActivity();

   return (task: StudyTask) => {
      if (!session) return;
      const { subject, subjectLevel } = fullSubjectBreakDown(plan.subjectInformation!);
      const { subjectPageUrl, subjectFullName, isDefaultSubject } = subjectCombinator(subject, subjectLevel);
      const { openId, simple, questions, difficult, purpose } = task;

      startActivity({
         planTask: { planId: plan.planId, sessionId: session.id, taskId: task.id, sourceId: task.source.id, studyDay: session.day },
         noteid: isDefaultSubject ? "" : task.source.id,
         subjectInformation: subjectFullName,
         topic: isDefaultSubject ? task.source.name : "",
         type: task.type,
         settings: { openId, simple, questions, difficult, purpose },
      });

      // In other subjects, every topic is one of the student's own notes.
      const noteId = isDefaultSubject ? openId : task.source.id;
      if (task.type === "notes") router.push(noteId ? `${subjectPageUrl}/note/${noteId}` : `${subjectPageUrl}/make-note`);
      else router.push(`${subjectPageUrl}${taskPages[task.type]}${isDefaultSubject ? "" : `?noteId=${task.source.id}`}`);
   };
}

type Tracked = { sourceId: string; resourceId: string | null; event: StudyTaskEvent };

/** The plan task this page was opened for, and a way to report back on it. */
export function usePlanTask (type: StudyTask["type"], subjectFullName: string) {
   const { activity } = useStudyActivity();
   const current = activity?.type === type && !!activity.planTask && topicKey(activity.subjectInformation) === topicKey(subjectFullName)
      ? activity : null;

   /** Without a plan task, the server still ticks off today's matching task for this topic, if there is one. */
   function track ({ sourceId, resourceId, event }: Tracked) {
      const planTask = current?.planTask?.sourceId === sourceId ? current.planTask : undefined;
      return trackPlanActivity({
         type, resourceId, event, sourceId,
         subjectInformation: subjectFullName,
         day: planTask?.studyDay ?? getToday(),
         planId: planTask?.planId, sessionId: planTask?.sessionId, taskId: planTask?.taskId,
      }).catch(() => null);
   }

   return {
      current,
      settings: current?.settings,
      planUrl: current ? `/study-plans/${current.planTask!.planId}` : null,
      track,
   };
}
