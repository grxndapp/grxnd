import { Metadata } from "next";
import { redirect } from "next/navigation";
import { dalRequireSubscriber } from "@/dal/helpers";
import { getCurrentUser } from "@/app/actions/user";
import { LmsError } from "@/lib/lms/errors";
import { runLms } from "@/lib/lms/service";
import { SHOW_CONNECT_UNI } from "@/lib/lms/show";
import CoursePage from "./CoursePage";

export const metadata: Metadata = { title: "Course" };

export default async function Course ({ params }: { params: Promise<{ id: string }> }) {
   if (!SHOW_CONNECT_UNI) redirect("/backpack");
   await dalRequireSubscriber();
   const user = await getCurrentUser();
   const found = await runLms({ userid: user!.userid!, email: user!.email! }, "course", { courseId: (await params).id })
      .catch(error => { if (error instanceof LmsError) return null; throw error; });
   if (!found) redirect("/backpack");
   return <CoursePage {...found} />;
}
