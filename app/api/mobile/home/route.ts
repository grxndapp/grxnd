import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { notesTable, quizzesTable, studyPlansTable } from "@/db/schemas";
import { getTodayStudyCards, deactivateStudyPlan } from "@/app/actions/study-plan";
import { awardPointsForCompletedSessions } from "@/app/actions/record-study-plan";
import { getDashboardMode, isExamToday, isStudyDay, pastExamDay } from "@/utils/studyPlan";
import { userSubjectsFromQn } from "@/utils/backpack";
import { fullSubjectBreakDown } from "@/utils/subjects";
import { getToday } from "@/utils/date";
import { StudyPlan, StudySession } from "@/types/global2";
import { subjectInfo, subjectInfoFromFullName } from "@/lib/mobile/subjects";
import { authed, fail, ok, plain } from "@/lib/mobile/http";

const londonToday = () => new Intl.DateTimeFormat("sv-SE", {
   timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit",
}).format(new Date());

type ActivePlan = {
   id: string; subjectInformation: string | null; days: number[];
   startDate: string; examDate: string | null;
};

// Data for the Pro home page (app/home/page.tsx + HomePage.tsx + StudyPlanCard.tsx).
// Non-Pro users get subscription_required; the app shows its paywall home instead.
export async function GET () {
   return authed(async user => {
      const [quizzes, notes, activePlans] = await Promise.all([
         db.select().from(quizzesTable).where(eq(quizzesTable.userid, user.userid!)).orderBy(desc(quizzesTable.createdAt)),
         db.select().from(notesTable).where(eq(notesTable.userid, user.userid!)).orderBy(desc(notesTable.createdAt)),
         db.select({
            id: studyPlansTable.planId, subjectInformation: studyPlansTable.subjectInformation, days: studyPlansTable.days,
            startDate: studyPlansTable.startDate, examDate: studyPlansTable.examDate,
         }).from(studyPlansTable)
            .where(and(eq(studyPlansTable.userid, user.userid!), eq(studyPlansTable.active, true))),
      ]) as unknown as [QuizT[], Note[], ActivePlan[]];

      const mode = getDashboardMode(quizzes.length + notes.length > 0, activePlans);

      const cards = await getTodayStudyCards(userSubjectsFromQn(quizzes, notes), notes);
      if ("error" in cards) return fail("server_error", "Couldn't load today's study plans.");

      const plans = (cards.plans ?? []) as StudyPlan[];
      const planSessions = (cards.planSessions ?? {}) as Record<string, { session: StudySession | null }>;
      const today = londonToday();
      const daysLeft = (plan: StudyPlan) => plan.examDate ? (Date.parse(plan.examDate) - Date.parse(today)) / 86_400_000 : null;

      // StudyPlanCard does these on every render on the web.
      await Promise.all(plans.map(async plan => {
         const session = planSessions[plan.planId]?.session;
         if (pastExamDay(plan, today) && plan.examDate) await deactivateStudyPlan(plan.planId, plan.examDate);
         if (session) await awardPointsForCompletedSessions(session.id, session.planId);
      }));

      const sorted = [...plans].sort((a, b) => (daysLeft(a) ?? Infinity) - (daysLeft(b) ?? Infinity));

      // Same visibility rules as StudyPlanCard.
      const visible = sorted.flatMap(plan => {
         const session = planSessions[plan.planId]?.session ?? null;
         if (!isStudyDay(plan, today) || !session) return [];
         if (session.status === "completed" || !session.tasks.some(t => !t.done)) return [];
         if (session.planId !== plan.planId || session.day !== today) return [];

         const info = subjectInfoFromFullName(plan.subjectInformation ?? "");
         return [{
            planId: plan.planId,
            subjectFullName: info.subjectFullName,
            color: info.color,
            pastelColor: info.pastelColor,
            subjectKey: info.subjectKey,
            isDefaultSubject: info.isDefaultSubject,
            subjectPageUrl: info.subjectPageUrl,
            examDate: plan.examDate,
            daysLeft: daysLeft(plan),
            session: {
               id: session.id, planId: session.planId, day: session.day, status: session.status,
               tasks: session.tasks,
            },
         }];
      });

      const examsToday = Array.from(new Set(
         sorted.filter(plan => isExamToday(plan.examDate, getToday())).map(plan => plan.subjectInformation ?? "")
      )).filter(Boolean);

      const lastQuizRow = quizzes[0] ?? null;
      const lastNoteRow = notes[0] ?? null;

      const lastQuiz = lastQuizRow && (() => {
         const info = subjectInfo(lastQuizRow.subject, lastQuizRow.subjectLevel);
         return {
            quizId: lastQuizRow.quizId,
            subjectFullName: info.subjectFullName, color: info.color, subjectPageUrl: info.subjectPageUrl,
            score: lastQuizRow.score, scorePercentage: lastQuizRow.scorePercentage,
            topic: lastQuizRow.topic, createdAt: lastQuizRow.createdAt,
         };
      })();

      const lastNote = lastNoteRow && (() => {
         const bd = fullSubjectBreakDown(lastNoteRow.folderCodeName);
         const info = subjectInfo(bd.subject, bd.subjectLevel);
         let title = "";
         try { title = JSON.parse(lastNoteRow.noteJson).title ?? ""; } catch {}
         return {
            noteid: lastNoteRow.noteid,
            subjectFullName: info.subjectFullName, color: info.color, subjectPageUrl: info.subjectPageUrl,
            title, createdAt: lastNoteRow.createdAt,
         };
      })();

      // Every active plan, not only today's: the app schedules study reminders from these.
      const reminders = activePlans.map(plan => ({
         planId: plan.id,
         subjectFullName: subjectInfoFromFullName(plan.subjectInformation ?? "").subjectFullName,
         days: plan.days, startDate: plan.startDate, examDate: plan.examDate,
         doneToday: planSessions[plan.id]?.session?.day === today && planSessions[plan.id]?.session?.status === "completed",
      }));

      return ok(plain({ mode, examsToday, plans: visible, reminders, lastQuiz, lastNote }));
   }, { subscriber: true });
}
