import { dalRequireAuthRedirect } from '@/dal/helpers'
import { Metadata } from 'next';
import { db } from '@/db';
import { grxndTutorUsageTable } from '@/db/schemas';
import { getTodayStudyCards } from '@/lib/todayStudyCards';
import { getTutorDiary, solvedQuestions } from '@/lib/tutorDiary';
import { nextExam } from '@/lib/tutorHome';
import { subjectInfoFromFullName } from '@/lib/mobile/subjects';
import { sanitise } from '@/utils/extractJson';
import { sessionProgress } from '@/utils/studyEngine';
import { isStudyDay } from '@/utils/studyPlan';
import GrxndTutorPage from './GrxndTutorPage';

export async function generateMetadata (): Promise<Metadata> {
   return { title: "Grxnd Tutor" }
}

export default async function page () {
   const user = await dalRequireAuthRedirect();
   const isPro = !!user.is_subscribed;

   const [solved, entries, cards] = await Promise.all([
      db.select({ id: grxndTutorUsageTable.id }).from(grxndTutorUsageTable).where(solvedQuestions(user.userid!)).limit(1),
      // The tools matter most, so they still show if the diary or today's plan can't be loaded.
      getTutorDiary(user.userid!).catch(err => { console.error(err); return null; }),
      isPro ? getTodayStudyCards(user.userid!).catch(err => { console.error(err); return null; }) : null,
   ]);

   const plans = (cards?.plans ?? []).map(plan => ({ plan, subject: subjectInfoFromFullName(plan.subjectInformation ?? "").subjectFullName }))
      .sort((a, b) => (a.plan.examDate ?? "9999").localeCompare(b.plan.examDate ?? "9999"));

   // The same rules as StudyPlanCard on Home.
   const next = plans.flatMap(({ plan, subject }) => {
      const session = cards!.planSessions[plan.planId]?.session;
      if (!session || session.status === "completed" || session.day !== cards!.today || !isStudyDay(plan, cards!.today)) return [];
      const [task] = sessionProgress(session.tasks).open;
      return task ? [{ plan, session, task, subjectFullName: subject }] : [];
   })[0] ?? null;

   return <GrxndTutorPage
      usageCount={solved.length}
      entries={entries}
      next={sanitise(next)}
      exam={cards && nextExam(plans.map(({ plan, subject }) => ({ subject, examDate: plan.examDate })), cards.today)}
      offerPlan={!!cards && plans.length === 0}
   />
}
