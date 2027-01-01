'use client'
import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { ListChecks, Plus, RefreshCw, Unplug } from "lucide-react"
import { lms, messageOf } from "@/lib/lms/client"
import { timeAgo } from "@/utils/date"
import { useModal } from "@/components/Modal/ModalContext"
import type { LmsConnection, LmsCourse } from "@/lib/lms/types"
import { CustomSpinner } from "@/components/Spinner/Spinner"
import { CourseRow } from "./CourseRow"
import type { BringingIn } from "./useMoodleTab"

type ConnectedProps = {
   connections: LmsConnection[];
   coursesOf: (connection: LmsConnection) => LmsCourse[];
   progress: BringingIn | null;
   onSignIn: (connection: LmsConnection) => Promise<void>;
   onChoose: (connectionId: string) => void;
   onAdd: () => void;
   onChanged: () => Promise<unknown>;
}

export default function Connected ({ connections, coursesOf, progress, onSignIn, onChoose, onAdd, onChanged }: ConnectedProps) {
   const router = useRouter();
   const { showModal, close } = useModal();
   const [busy, setBusy] = useState<string | null>(null);

   async function run (id: string, work: () => Promise<unknown>, done?: string) {
      setBusy(id);
      try {
         await work();
         if (done) toast.success(done);
      } catch (error) {
         toast.error(messageOf(error));
         await onChanged().catch(() => {});
      }
      setBusy(null);
   }

   function disconnect (connection: LmsConnection) {
      showModal({ content: (
         <div className="box full dfb column gap-10">
            <div className="text-m bold-600 full">Disconnect {connection.siteName}?</div>
            <div className="text-xxs grey-5 full mb-1">Its courses and files leave Grxnd. Your notes and quizzes stay.</div>
            <button className="xs pd-15 full radius-20" style={{ background: "#d92121" }} onClick={() => {
               close();
               run(connection.id, async () => { await lms("disconnect", { connectionId: connection.id }); await onChanged(); }, "Disconnected");
            }}>Disconnect</button>
            <button className="xs pd-15 full radius-20 outline-black tiny-shadow" onClick={close}>Keep it</button>
         </div>
      ) });
   }

   return (<>
      <div className="text-xl bold-700 full accent-color-gradient-dark-text">Your uni</div>
      <div className="text-xxs grey-5 full">Connected here and in the Grxnd app.</div>
      {connections.map(connection => {
         const chosen = coursesOf(connection).filter(course => course.chosen);
         const left = chosen.reduce((sum, course) => sum + course.toBringIn, 0);
         const working = busy === connection.id;
         const bringing = progress?.connectionId === connection.id ? progress : null;
         const signedOut = connection.status === "signed_out";
         return (
            <section key={connection.id} className="connect-connection">
               <div className="connect-card">
                  <div className="text-s bold-600 full">{connection.siteName}</div>
                  <p>{signedOut ? "Your uni signed Grxnd out. Sign in again to get new files."
                     : connection.lastSyncedAt ? `Last checked ${timeAgo(new Date(connection.lastSyncedAt).getTime())}` : "Connected"}</p>
                  {bringing ? (
                     <div role="status">
                        <p>Bringing in your files: {bringing.done} of {bringing.total}. Keep this page and Moodle open.</p>
                        <div className="connect-bar"><div style={{ transform: `scaleX(${bringing.done / bringing.total})` }} /></div>
                     </div>
                  ) : !signedOut && left > 0 && <p>{left} {left === 1 ? "file is" : "files are"} still to come. Press <b>Get new files</b> to finish.</p>}
                  <div className="connect-actions">
                     <button className="xxs pd-14 pdx-2 radius-20 accent-hover" disabled={working || !!bringing}
                        onClick={() => run(connection.id, async () => {
                           if (signedOut || connection.method === "page") return onSignIn(connection);
                           await lms("refresh", { connectionId: connection.id });
                           await onChanged();
                           toast.success("You're up to date");
                        })}
                     >
                        {working ? <CustomSpinner color="#fff" size={17} /> : <RefreshCw size={17} />} {signedOut ? "Sign in again" : "Get new files"}
                     </button>
                     <button className="xxs pd-14 pdx-2 radius-20 outline-black tiny-shadow" disabled={working || !!bringing} onClick={() => onChoose(connection.id)}><ListChecks size={17} /> Choose courses</button>
                     <button className="xxs pd-14 pdx-2 radius-20 outline-black tiny-shadow" disabled={working || !!bringing} onClick={() => disconnect(connection)}><Unplug size={17} /> Disconnect</button>
                  </div>
               </div>
               <div className="connect-list">
                  {chosen.map(course => <CourseRow key={course.id} course={course} onOpen={() => router.push(`/backpack/course/${course.id}`)} />)}
               </div>
            </section>
         )
      })}
      <button className="xxs pd-14 full radius-20 outline-black tiny-shadow" onClick={onAdd}><Plus size={17} /> Add another uni</button>
   </>)
}
