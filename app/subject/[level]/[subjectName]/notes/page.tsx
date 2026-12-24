import { dalDbOperation, dalRequireAuth, dalRequireSubscriber } from "@/dal/helpers";
import { db } from "@/db";
import { notesTable } from "@/db/schemas";
import { and, desc, eq } from "drizzle-orm";
import { titleCase } from "@/lib/str";
import SubjectNotesPage from "./SubjectNotesPage";
import { noteTitleOnly } from "@/lib/studyRows";
import LoadingPage from "./loading";

type SubjectStatProps = {
   params: Promise<{
      level: string;
      subjectName: string;
   }>
}

export const dynamic = "force-dynamic";

export default async function SubjectNotes ({ params }: SubjectStatProps) {
   await dalRequireSubscriber();

   const { subjectName: sn, level } = await params;
   const actualLevel = level == "none" ? "" : level.replaceAll("-"," ");

   const subjectName = sn.replaceAll("-"," ");
   const folderCodeName = `${actualLevel ? actualLevel+' ' : ''}${subjectName}`.toLowerCase().replaceAll("-"," ");

   const subjectNotes = await dalRequireAuth(user => 
      dalDbOperation(async () => {
         return await db
            .select()
            .from(notesTable)
            .where(and(
               eq(notesTable.userid, user.userid!),
               eq(notesTable.folderCodeName, folderCodeName)
            ))
            .orderBy(desc(notesTable.createdAt))
      })
   );

   if (subjectNotes.success) {
      return (
         <SubjectNotesPage 
            subjectLevel={titleCase(actualLevel.replaceAll("-"," "))}
            subject={subjectName.replaceAll("-"," ")} 
            notes={subjectNotes.data.map(note => ({ ...note, noteJson: noteTitleOnly(note.noteJson) })) as any}
         />
      );
   } else {
      return <LoadingPage />;
   }
}