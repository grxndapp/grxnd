import { desc, eq } from "drizzle-orm";
import { after } from "next/server";
import { db } from "@/db";
import { notesTable, quizzesTable } from "@/db/schemas";
import { deactivateStudyPlan } from "@/app/actions/study-plan";
import { getTodayStudyCards } from "@/lib/todayStudyCards";
import { getStudyStreak } from "@/app/actions/studyStreak";
import { awardPointsForCompletedSessions } from "@/app/actions/record-study-plan";
import { getDashboardMode, isExamToday, isStudyDay, pastExamDay } from "@/utils/studyPlan";
import { fullSubjectBreakDown } from "@/utils/subjects";
import { getToday } from "@/utils/date";
import { gradeOf, passMarkFor, sessionProgress } from "@/utils/studyEngine";
import { sessionForApp } from "@/lib/mobile/planTasks";
import { StudyPlan, StudySession } from "@/types/global2";
import { subjectInfo, subjectInfoFromFullName } from "@/lib/mobile/subjects";
import { authed, ok, plain } from "@/lib/mobile/http";

// Data for the Pro home page (app/home/page.tsx + HomePage.tsx + StudyPlanCard.tsx).
// Non-Pro users get subscription_required; the app shows its paywall home instead.
export async function GET (request: Request) {
   return authed(async user => {
      // Home only shows the latest quiz and note, so don't load all of them.
      const [[lastQuizRow], [lastNoteRow], { plans, planSessions, today }, streak] = await Promise.all([
         db.select({
               quizId: quizzesTable.quizId, subject: quizzesTable.subject, subjectLevel: quizzesTable.subjectLevel,
               topic: quizzesTable.topic, score: quizzesTable.score, scorePercentage: quizzesTable.scorePercentage,
               createdAt: quizzesTable.createdAt,
            })
            .from(quizzesTable).where(eq(quizzesTable.userid, user.userid!)).orderBy(desc(quizzesTable.createdAt)).limit(1),
         db.select().from(notesTable).where(eq(notesTable.userid, user.userid!)).orderBy(desc(notesTable.createdAt)).limit(1),
         getTodayStudyCards(user.userid!),
         getStudyStreak(),
      ]);

      const mode = getDashboardMode(!!lastQuizRow || !!lastNoteRow, plans);
      const daysLeft = (plan: StudyPlan) => plan.examDate ? (Date.parse(plan.examDate) - Date.parse(today)) / 86_400_000 : null;

      // StudyPlanCard does these on the web. The page doesn't show the result, so don't keep the student waiting.
      const past = plans.filter(plan => plan.examDate && pastExamDay(plan, today));
      const unawarded = Object.values(planSessions).flatMap(({ session }) =>
         session?.status === "completed" && !session.extraPointsAwarded ? [session] : []
      );
      if (past.length || unawarded.length) {
         after(() => Promise.all([
            ...past.map(plan => deactivateStudyPlan(plan.planId, plan.examDate!)),
            ...unawarded.map(session => awardPointsForCompletedSessions(session.id, session.planId)),
         ]));
      }

      const sorted = [...plans].sort((a, b) => (daysLeft(a) ?? Infinity) - (daysLeft(b) ?? Infinity));

      // Same visibility rules as StudyPlanCard.
      const visible = sorted.flatMap(plan => {
         const session = planSessions[plan.planId]?.session ?? null;
         if (!isStudyDay(plan, today) || !session) return [];
         if (session.status === "completed" || !sessionProgress(session.tasks).open.length) return [];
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
            passMark: passMarkFor(plan.targetGrade),
            session: {
               id: session.id, planId: session.planId, day: session.day, status: session.status,
               tasks: sessionForApp(request, session).tasks,
            },
         }];
      });

      const examsToday = Array.from(new Set(
         sorted.filter(plan => isExamToday(plan.examDate, getToday())).map(plan => plan.subjectInformation ?? "")
      )).filter(Boolean);

      const lastQuiz = !lastQuizRow ? null : (() => {
         const info = subjectInfo(lastQuizRow.subject ?? "", lastQuizRow.subjectLevel ?? "");
         return {
            quizId: lastQuizRow.quizId,
            subjectFullName: info.subjectFullName, color: info.color, subjectPageUrl: info.subjectPageUrl,
            score: lastQuizRow.score, scorePercentage: lastQuizRow.scorePercentage,
            topic: lastQuizRow.topic, createdAt: lastQuizRow.createdAt,
         };
      })();

      const lastNote = !lastNoteRow ? null : (() => {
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
      const reminders = plans.map(plan => ({
         planId: plan.planId,
         /** What today's session has next, so today's reminder can name it. */
         nextTopic: sessionProgress(planSessions[plan.planId]?.session?.tasks ?? []).open[0]?.source.name ?? null,
         targetGrade: gradeOf(plan.targetGrade),
         subjectFullName: subjectInfoFromFullName(plan.subjectInformation ?? "").subjectFullName,
         days: plan.days, startDate: plan.startDate, examDate: plan.examDate,
         doneToday: nothingLeft(planSessions[plan.planId]?.session ?? null, today),
      }));

      return ok(plain({ mode, examsToday, plans: visible, reminders, streak: streak.currentStreak, lastQuiz, lastNote }));
   }, { subscriber: true });
}

/** Finished, or moved on from everything that was left. There's nothing to remind them about. */
function nothingLeft (session: StudySession | null, today: string) {
   if (!session || session.day !== today) return false;
   return session.status === "completed" || (session.tasks.length > 0 && sessionProgress(session.tasks).open.length === 0);
}
