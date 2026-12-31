'use client'
import "./MoodleTest.css"
import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { connectMoodleWithLink } from "@/app/actions/moodle"
import { MoodleConnection } from "@/lib/lms/moodleTypes"
import { CustomSpinner } from "@/components/Spinner/Spinner"
import AppWrapper from "@/components/AppWrapper/AppWrapper"
import ConnectMoodle from "./ConnectMoodle"
import ImportedCourses from "./ImportedCourses"
import MoodleWork from "./MoodleWork"
import { useMoodleTab } from "./useMoodleTab"

export default function MoodleTestPage ({ userid, connection }: { userid: string; connection: MoodleConnection | null }) {
   const router = useRouter();
   const [finishing, setFinishing] = useState(false);
   const [error, setError] = useState<string | null>(null);
   const channel = useRef<BroadcastChannel | null>(null);
   const { imported, getFiles, forget, reload } = useMoodleTab(userid, () => channel.current?.postMessage("connected"));

   // The school's sign-in opens in its own tab, so whichever tab finishes tells the other one.
   useEffect(() => {
      const tabs = new BroadcastChannel("grxnd-moodle");
      tabs.onmessage = () => { reload(); router.refresh(); };
      channel.current = tabs;
      return () => tabs.close();
   }, [router, reload]);

   // Left by /moodle-test/return when the browser brings the student back from their school's sign-in.
   useEffect(() => {
      const link = sessionStorage.getItem("grxnd-moodle-link");
      if (!link) return;
      sessionStorage.removeItem("grxnd-moodle-link");
      setFinishing(true);
      connectMoodleWithLink(link)
         .then(result => result.ok ? connected() : setError(result.message))
         .catch(() => setError("Something went wrong. Try again in a minute."))
         .finally(() => setFinishing(false));
   }, []);

   function connected () {
      setError(null);
      channel.current?.postMessage("connected");
      router.refresh();
   }

   return (
      <AppWrapper>
         <div className="moodle-page">
            {finishing ? (
               <div className="moodle-waiting"><CustomSpinner size={22} /> Connecting your Moodle</div>
            ) : connection ? (
               <MoodleWork
                  key={connection.siteUrl + connection.studentName}
                  connection={connection}
                  imported={imported}
                  getFiles={getFiles}
                  onDisconnected={(message) => {
                     if (!message) forget(); // they pressed Disconnect, rather than the connection running out
                     setError(message ?? null);
                     router.refresh();
                  }}
               />
            ) : imported ? (<>
               <div className="moodle-header">
                  <h1>{imported.siteName}</h1>
                  <button className="grey xxxs no-shadow" onClick={forget}>Disconnect</button>
               </div>
               <ImportedCourses courses={imported.courses} getFiles={getFiles} />
            </>
            ) : (
               <ConnectMoodle startError={error} onConnected={connected} />
            )}
         </div>
      </AppWrapper>
   )
}
