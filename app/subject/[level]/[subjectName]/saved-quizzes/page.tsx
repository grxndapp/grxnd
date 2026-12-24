import { dalDbOperation, dalRequireAuth, dalRequireSubscriber } from "@/dal/helpers";
import { db } from "@/db";
import { and, desc, eq, isNotNull, ne } from "drizzle-orm";
import { titleCase } from "@/lib/str";
import { quizzesTable } from "@/db/schemas";
import { quizSummaryColumns } from "@/lib/studyRows";
import LoadingPage from "./loading";
import QuizzesPage from "./QuizzesPage";

type SubjectStatProps = {
   params: Promise<{
      level: string;
      subjectName: string;
   }>
}

export const dynamic = "force-dynamic";

export default async function SubjectSavedQuizzes ({ params }: SubjectStatProps) {
   await dalRequireSubscriber();

   const { subjectName: sn, level } = await params;
   const actualLevel = level == "none" ? "" : titleCase(level.replaceAll("-"," "));
   const subjectName = sn.replaceAll("-"," ");
   const subject = titleCase(subjectName.replaceAll("-"," "))

   const savedQuizzes = await dalRequireAuth(user => 
      dalDbOperation(async () => {
         return await db
            .select(quizSummaryColumns).from(quizzesTable)
            .where(and(
               eq(quizzesTable.userid, user.userid!),
               eq(quizzesTable.subjectLevel, actualLevel),
               eq(quizzesTable.subject, subject),
               isNotNull(quizzesTable.quizJson)
            ))
            .orderBy(desc(quizzesTable.createdAt))
      })
   );

   if (savedQuizzes.success) {
      return <QuizzesPage subject={subject} subjectLevel={actualLevel} savedQuizzes={JSON.parse(JSON.stringify(savedQuizzes.data))} />
   } else {
      return <LoadingPage />;
   }
}