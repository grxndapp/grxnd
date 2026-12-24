import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { notesTable, quizzesTable, studyPlansTable } from "@/db/schemas";
import { deleteStudyPlan, getPlanPageData } from "@/app/actions/study-plan";
import { userSubjectsFromQn } from "@/utils/backpack";
import { fullSubjectBreakDown } from "@/utils/subjects";
import { subjectInfoFromFullName } from "@/lib/mobile/subjects";
import { authed, fail, ok, plain } from "@/lib/mobile/http";

const londonToday = () => new Intl.DateTimeFormat("sv-SE", {
   timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit",
}).format(new Date());

// app/study-plans/[planId]/page.tsx + the loadData() in StudyPlanPage.tsx, done on the server.
export async function GET (_request: Request, { params }: { params: Promise<{ planId: string }> }) {
   return authed(async user => {
      const { planId } = await params;
      const [plan] = await db.select().from(studyPlansTable)
         .where(and(eq(studyPlansTable.userid, user.userid!), eq(studyPlansTable.planId, planId))).limit(1);
      if (!plan) return fail("not_found", "Study plan not found.");

      const bd = fullSubjectBreakDown(plan.subjectInformation!);
      const [quizzes, notes] = await Promise.all([
         db.select().from(quizzesTable).where(and(
            eq(quizzesTable.userid, user.userid!),
            eq(quizzesTable.subject, bd.subject),
            eq(quizzesTable.subjectLevel, bd.subjectLevel),
         )).orderBy(desc(quizzesTable.createdAt)),
         db.select().from(notesTable).where(and(
            eq(notesTable.userid, user.userid!),
            eq(notesTable.folderCodeName, plan.subjectInformation!.toLowerCase()),
         )).orderBy(desc(notesTable.createdAt)),
      ]) as unknown as [QuizT[], Note[]];

      const userSubjects = userSubjectsFromQn(quizzes, notes);
      const overview = await getPlanPageData(plan.planId, londonToday(), async p => {
         const normalise = (value: string) => value.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
         const subjectName = p.subjectInformation?.trim() ?? "";
         const subjectKey = normalise(subjectName);
         const rows: Record<string, number | null>[] = (Object.entries(userSubjects as Record<string, any[]>)
            .find(([name]) => normalise(name) === subjectKey)?.[1]) ?? [];
         const sources = rows.flatMap(row => Object.keys(row).map(title => ({
            id: `${subjectKey}/${normalise(title)}`,
            name: title.trim(),
         })));
         return { subjectName, userSubjects, sources } as any;
      });

      return ok(plain({
         studyPlan: plan,
         subject: subjectInfoFromFullName(plan.subjectInformation ?? ""),
         overview,
         quizzes,
         notes,
      }));
   });
}

export async function DELETE (_request: Request, { params }: { params: Promise<{ planId: string }> }) {
   return authed(async () => {
      const { planId } = await params;
      const deleted = await deleteStudyPlan(planId);
      if (!deleted) return fail("not_found", "Study plan not found.");
      return ok({ ok: true });
   });
}
