import { dalDbOperation, dalRequireAdmin, dalRequireAdminAuth } from "@/dal/helpers";
import { getAdminStats } from "@/lib/adminStats";
import { Metadata } from "next";
import LoadingPage from "./loading";
import StatsPage from "./StatsPage";

export async function generateMetadata (): Promise<Metadata> {
   return { title: "Stats" }
}

export default async function AdminStats () {
   await dalRequireAdmin();

   const dataReq = await dalRequireAdminAuth(() => dalDbOperation(getAdminStats));
   if (!dataReq.success) return <LoadingPage />

   return <StatsPage stats={dataReq.data} />
}
