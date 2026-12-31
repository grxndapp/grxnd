import { Metadata } from "next";
import { dalRequireAuthRedirect } from "@/dal/helpers";
import { readConnection } from "@/lib/lms/moodleCookies";
import MoodleTestPage from "./MoodleTestPage";

export const metadata: Metadata = { title: "Moodle Test", robots: { index: false } };

export default async function MoodleTest () {
   const user = await dalRequireAuthRedirect();
   const saved = await readConnection(user.userid!);
   return (
      <MoodleTestPage userid={user.userid!} connection={saved && { siteName: saved.siteName, siteUrl: saved.site,
         studentName: saved.calendar === undefined ? saved.studentName : "",
         calendarOnly: saved.calendar !== undefined,
      }} />
   );
}
