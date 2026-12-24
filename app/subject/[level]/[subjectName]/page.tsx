import { dalDbOperation, dalRequireSubscribedAuth } from "@/dal/helpers";
import { db } from "@/db";
import { notesTable, quizzesTable } from "@/db/schemas";
import { and, desc, eq, or } from "drizzle-orm";
import { titleCase } from "@/lib/str";
import { noteSummaryColumns, quizSummaryColumns } from "@/lib/studyRows";
import SubjectStatPage from "./SubjectStatPage";
import LoadingPage from "./loading";
import NotFoundPage from "@/components/NotFoundPage/NotFoundPage";

type SubjectStatProps = {
   params: Promise<{
      level: string;
      subjectName: string;
   }>
}

export const dynamic = "force-dynamic";

export default async function SubjectStat ({ params }: SubjectStatProps) {
   const { subjectName: sn, level } = await params;
   const actualLevel = level == "none" ? "" : level;
   const subjectName = sn.replaceAll("-"," ");
   const folderCodeName = `${actualLevel ? actualLevel+' ' : ''}${subjectName}`.toLowerCase().replaceAll("-"," ");

   const quizzes = await dalRequireSubscribedAuth(user =>
      dalDbOperation(async () => {
         const getQuizzes = db
            .select(quizSummaryColumns).from(quizzesTable)
            .where(and(
               eq(quizzesTable.userid, user.userid!),
               or(
                  and(
                     eq(quizzesTable.subject, `${titleCase(subjectName.replaceAll("-"," "))}`),
                     eq(quizzesTable.subjectLevel, `${titleCase(actualLevel.replaceAll("-"," "))}`),
                  ),
                  and(
                     eq(quizzesTable.subject, `${titleCase(subjectName.replaceAll("-"," "))}`),
                     eq(quizzesTable.subjectLevel, ''),
                  )
               )
            ))
         
         const getNotes = db
            .select(noteSummaryColumns)
            .from(notesTable)
            .where(and(
               eq(notesTable.userid, user.userid!),
               eq(notesTable.folderCodeName, folderCodeName)
            ))
            .orderBy(desc(notesTable.createdAt))
            .limit(3);
         
         const [quizzes, notes] = await Promise.all([getQuizzes, getNotes]);
         return { notes, quizzes }
      })
   )

   if (quizzes.success) {
      if ((quizzes.data.notes.length + quizzes.data.quizzes.length) > 0) {
         return (
            <SubjectStatPage 
               subjectLevel={titleCase(actualLevel.replaceAll("-"," "))}
               subject={subjectName.replaceAll("-"," ")} 
               quizzes={quizzes.data.quizzes as any}
               notes={quizzes.data.notes as any}
            />
         );
      } else {
         return <NotFoundPage item="subject" />
      }
   } else {
      return <NotFoundPage item="subject" />
   }
}