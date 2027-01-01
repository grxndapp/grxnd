import { Metadata } from "next";
import { notFound } from "next/navigation";
import { dalRequireSubscriber } from "@/dal/helpers";
import { getCurrentUser } from "@/app/actions/user";
import { runLms } from "@/lib/lms/service";
import { SHOW_CONNECT_UNI } from "@/lib/lms/show";
import ConnectPage from "./ConnectPage";

export const metadata: Metadata = { title: "Connect your uni" };

export default async function Connect () {
   if (!SHOW_CONNECT_UNI) notFound();
   await dalRequireSubscriber();
   const user = await getCurrentUser();
   const student = { userid: user!.userid!, email: user!.email! };
   return <ConnectPage email={student.email} start={await runLms(student, "overview", {})} />;
}
