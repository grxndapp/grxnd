import { dalDbOperation, dalRequireAdmin, dalRequireAdminAuth } from "@/dal/helpers";
import { db } from "@/db";
import { usersTable } from "@/db/schemas";
import { Metadata } from "next";
import LoadingPage from "./loading";
import AdminPage from "./AdminPage";

export async function generateMetadata (): Promise<Metadata> {
   return { title: "Admin Dashboard" }
}

export default async function Admin () {
   await dalRequireAdmin();

   const dataReq = await dalRequireAdminAuth(user => 
      dalDbOperation(async () => {
         const usersGraph = await db
            .select({
               name: usersTable.name,
               email: usersTable.email,
               userid: usersTable.userid,
               oauth_provider: usersTable.oauth_provider,
               user_role: usersTable.user_role,
               is_subscribed: usersTable.is_subscribed,
               onboarded: usersTable.onboarded,
               referralChannel: usersTable.referralChannel,
               studentType: usersTable.studentType,
               createdAt: usersTable.createdAt,
            })
            .from(usersTable)

         return { usersGraph };
      })
   )

   if (dataReq.success) {
      const { usersGraph } = dataReq.data;
      return <AdminPage
         usersGraph={JSON.parse(JSON.stringify(usersGraph))}
      />;
   } else {
      return <LoadingPage />
   }

}