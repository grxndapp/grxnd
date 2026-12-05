import { dalDbOperation, dalRequireAuth, dalRequireAuthRedirect } from '@/dal/helpers'
import { Metadata } from 'next';
import { getCurrentUser } from '../actions/user';
import { redirect } from 'next/navigation';
import { db } from '@/db';
import { grxndTutorUsageTable } from '@/db/schemas';
import { desc, eq } from 'drizzle-orm';
import { sanitise } from '@/utils/extractJson';
import LoadingPage from './loading';
import GrxndTutorPage from './GrxndTutorPage';

export async function generateMetadata (): Promise<Metadata> {
   return { title: "Grxnd Tutor" }
}

export default async function page () {
   await dalRequireAuthRedirect();

   const user = await getCurrentUser();
   if (user == null) redirect("/sign-in");

   const allGrxndTutorUsage = await dalRequireAuth(user => 
      dalDbOperation(async () => {
         return await db.select().from(grxndTutorUsageTable)
            .where(eq(grxndTutorUsageTable.userid, user.userid!))
            .orderBy(desc(grxndTutorUsageTable.createdAt));
      })
   )

   if (allGrxndTutorUsage.success) {
      return <GrxndTutorPage userTutorUsage={sanitise(allGrxndTutorUsage.data)} />
   } else {
      return <LoadingPage />
   }

}
