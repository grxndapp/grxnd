'use client'
import "./connect.css"
import { useCallback, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { ArrowLeft } from "lucide-react"
import { lms, messageOf } from "@/lib/lms/client"
import { UNI_LINK } from "@/lib/lms/webSignIn"
import type { LmsConnection, LmsOverview, LmsSignIn } from "@/lib/lms/types"
import AppWrapper from "@/components/AppWrapper/AppWrapper"
import BackpackBreadcrumb from "@/components/BackpackBreadcrumb/BackpackBreadcrumb"
import Spacing from "@/components/Spacing/Spacing"
import { CustomSpinner } from "@/components/Spinner/Spinner"
import PickUni from "./PickUni"
import SignIn from "./SignIn"
import ChooseCourses from "./ChooseCourses"
import Connected from "./Connected"
import { useMoodleTab } from "./useMoodleTab"

type ConnectPageProps = { email: string; start: LmsOverview };
type Signing = { signIn: LmsSignIn; lastSyncedAt: string | null };

export default function ConnectPage ({ email, start }: ConnectPageProps) {
   const router = useRouter();
   const [overview, setOverview] = useState(start);
   const [signing, setSigning] = useState<Signing | null>(null);
   const [adding, setAdding] = useState(false);
   const [choosingId, setChoosingId] = useState<string | null>(null);
   const [finishing, setFinishing] = useState(false);

   const reload = useCallback(async () => {
      const latest = await lms("overview", {});
      setOverview(latest);
      return latest;
   }, []);

   const connectedNow = useCallback(async () => {
      setSigning(null);
      setAdding(false);
      await reload();
   }, [reload]);

   const tab = useMoodleTab(email, connectedNow, reload);

   // Back from the uni's own sign-in page, with the link that finishes connecting.
   useEffect(() => {
      const link = sessionStorage.getItem(UNI_LINK);
      if (!link) return;
      sessionStorage.removeItem(UNI_LINK);
      setFinishing(true);
      lms("link", { link: decodeURIComponent(link) }).then(connectedNow)
         .catch(error => toast.error(messageOf(error))).finally(() => setFinishing(false));
   }, [connectedNow]);

   // They might finish signing in on their phone or in another tab, so keep checking while they do.
   const signingNow = useRef(signing);
   signingNow.current = signing;
   useEffect(() => {
      if (!signing) return;
      const timer = setInterval(async () => {
         if (document.hidden) return;
         const latest = await lms("overview", {}).catch(() => null);
         const current = signingNow.current;
         const connection = latest?.connections.find(({ id }) => id === current?.signIn.connectionId);
         if (!latest || !current || connection?.status !== "connected" || connection.lastSyncedAt === current.lastSyncedAt) return;
         setOverview(latest);
         setSigning(null);
         setAdding(false);
      }, 4000);
      return () => clearInterval(timer);
   }, [signing]);

   async function signInTo (uni: { uniId?: string; address?: string }) {
      const signIn = await lms("start", { ...uni, from: "website" });
      const connection = overview.connections.find(({ id }) => id === signIn.connectionId);
      setSigning({ signIn, lastSyncedAt: connection?.lastSyncedAt ?? null });
   }

   const connections = overview.connections.filter(({ status }) => status !== "waiting");
   const choosing: LmsConnection | undefined = connections.find(({ id }) => id === choosingId) ?? connections.find(connection => connection.choosing);
   const coursesOf = (connection: LmsConnection) => overview.courses.filter(({ connectionId }) => connectionId === connection.id);

   function show () {
      if (tab.reading || finishing) return (
         <div className="box full dfb column align-center gap-15 pd-6" role="status">
            <CustomSpinner size={34} color="var(--accent-color)" />
            <div className="text-s bold-600 text-center">Getting your courses</div>
            <div className="text-xxs grey-5 text-center">This can take a minute. Keep this page open.</div>
         </div>
      );
      if (signing) return <SignIn signIn={signing.signIn} onConnected={connectedNow} onBack={() => setSigning(null)} />;
      if (choosing) return (
         <ChooseCourses
            key={choosing.id} connection={choosing} courses={coursesOf(choosing)}
            onBack={choosing.choosing ? undefined : () => setChoosingId(null)}
            onChosen={async () => { setChoosingId(null); await reload(); if (choosing.method === "page") tab.bringIn(choosing.id); }}
         />
      );
      if (connections.length && !adding) return (
         <Connected
            connections={connections} coursesOf={coursesOf} progress={tab.progress}
            onSignIn={connection => signInTo(connection.uniId ? { uniId: connection.uniId } : { address: connection.siteUrl })}
            onChoose={setChoosingId} onAdd={() => setAdding(true)} onChanged={reload}
         />
      );
      return (<>
         {adding && (
            <button className="xxs pd-12 pdx-2 radius-20 outline-black tiny-shadow connect-back" onClick={() => setAdding(false)}><ArrowLeft size={17} /> Back</button>
         )}
         <PickUni unis={overview.unis} onPick={signInTo} onUpload={() => router.push("/note-maker?custom-subject=1")} />
      </>);
   }

   return (
      <AppWrapper>
         <div className="box full h-full">
            <BackpackBreadcrumb startingBackpack links={[]} />
            <div className="connect-page">{show()}</div>
            <Spacing size={4} />
         </div>
      </AppWrapper>
   )
}
