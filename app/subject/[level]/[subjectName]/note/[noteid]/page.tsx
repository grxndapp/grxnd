import { dalDbOperation, dalRequireSubscribedAuth, dalRequireSubscriber } from "@/dal/helpers";
import { db } from "@/db";
import { notesTable } from "@/db/schemas";
import { and, eq } from "drizzle-orm";
import { titleCase } from "@/lib/str";
import SubjectNotePage from "./SubjectNotePage";
import LoadingPage from "./loading";
import { Metadata } from "next";
import NotFoundPage from "@/components/NotFoundPage/NotFoundPage";

type NoteBookProps = {
   params: Promise<{
      noteid: string;
      level: string;
      subjectName: string;
   }>
}

export const dynamic = "force-dynamic";

export async function generateMetadata ({ params }: NoteBookProps): Promise<Metadata> {
   await dalRequireSubscriber();
   const { noteid } = await params;

   const notes = await dalRequireSubscribedAuth(user =>
      dalDbOperation(async () => {
         return await db
            .select().from(notesTable)
            .where(and(eq(notesTable.userid, user.userid!), eq(notesTable.noteid, noteid)))
            .limit(1)
      })
   )
   
   const title = notes.success
      ? (notes.data.length > 0) 
         ? `${notes.data[0].noteJson ? JSON.parse(notes.data[0].noteJson).title : "Grxnd | AI Study Helper"}`
         : "Grxnd | AI Study Helper"
      : "Grxnd | AI Study Helper"

   return { title }
}

export default async function NoteBook ({ params }: NoteBookProps) {
   await dalRequireSubscriber();

   const { subjectName, level, noteid } = await params;
   const actualLevel = level == "none" ? "" : level.replaceAll("-"," ");

   const notes = await dalRequireSubscribedAuth(user =>
      dalDbOperation(async () => {
         return await db
            .select().from(notesTable)
            .where(and(eq(notesTable.userid, user.userid!), eq(notesTable.noteid, noteid)))
            .limit(1)
      })
   )
   
   if (notes.success && notes.data.length > 0) {
      return <SubjectNotePage 
         subjectLevel={titleCase(actualLevel.replaceAll("-"," "))}
         subject={subjectName.replaceAll("-"," ")} 
         note={notes.data[0] as any}
      />;
   } else {
      return <NotFoundPage item="note" />
   }
}