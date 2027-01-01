'use client'
import { useCallback, useEffect, useRef, useState } from "react"
import { uploadPresigned } from "@vercel/blob/client"
import { toast } from "sonner"
import { lms, messageOf } from "@/lib/lms/client"
import { fileExtension, fileProblem, studyFileTypes } from "@/lib/lms/types"

/** Tells this browser's own Send to Grxnd button from any other page that opens Grxnd. */
export function bookmarkKey () {
   const saved = localStorage.getItem("grxnd-uni-key");
   if (saved) return saved;
   const key = crypto.randomUUID();
   localStorage.setItem("grxnd-uni-key", key);
   return key;
}

type FileAnswer = { name?: string; data?: ArrayBuffer; problem?: string; signedOut?: boolean; final?: boolean };
export type BringingIn = { connectionId: string; done: number; total: number };

/**
 * Talks to the Moodle tab that opened this one with the Send to Grxnd button. Moodle sends the list of
 * courses first, then each file when it's asked for. This tab uploads them to the student's account.
 */
export function useMoodleTab (email: string, onCourses: () => Promise<void>, onChanged: () => Promise<unknown>) {
   const [reading, setReading] = useState(false);
   const [progress, setProgress] = useState<BringingIn | null>(null);
   const moodle = useRef<{ tab: Window; origin: string } | null>(null);
   const waiting = useRef(new Map<string, (answer: FileAnswer) => void>());
   const busy = useRef(false);

   const getFile = useCallback((id: string, url: string, kind: string) => new Promise<FileAnswer>(resolve => {
      const from = moodle.current;
      if (!from || from.tab.closed) return resolve({ problem: "Your Moodle tab was closed.", signedOut: true });
      const timer = setTimeout(() => { waiting.current.delete(id); resolve({ problem: "Moodle didn't answer." }); }, 90_000);
      waiting.current.set(id, answer => { clearTimeout(timer); waiting.current.delete(id); resolve(answer); });
      from.tab.postMessage({ type: "grxnd-get", key: bookmarkKey(), id, url, kind }, from.origin);
   }), []);

   const bringIn = useCallback(async (connectionId: string) => {
      if (!moodle.current || busy.current) return;
      busy.current = true;
      try {
         const { files } = await lms("waitingFiles", { connectionId });
         let done = 0;
         const left = [...files];
         let stopped: string | null = null;
         if (files.length) setProgress({ connectionId, done, total: files.length });
         await Promise.all([1, 2].map(async () => {
            for (let file = left.shift(); file && !stopped; file = left.shift()) {
               const answer = await getFile(file.id, file.url, file.kind);
               if (answer.signedOut) { stopped = answer.problem ?? null; return; }
               if (answer.data && answer.name) {
                  const problem = fileProblem(answer.name, answer.data.byteLength);
                  if (problem) await lms("fileDone", { materialId: file.id, fileName: answer.name, problem });
                  else {
                     const type = fileExtension(answer.name);
                     const { pathname } = await uploadPresigned(`grxnd-uploads/${email}/${file.id}.${type}`,
                        new File([answer.data], answer.name, { type: studyFileTypes[type] }), { access: "private", handleUploadUrl: "/api/file/upload" });
                     await lms("fileDone", { materialId: file.id, pathname, fileName: answer.name });
                  }
               } else if (answer.final) await lms("fileDone", { materialId: file.id, problem: answer.problem });
               setProgress({ connectionId, done: ++done, total: files.length });
            }
         }));
         if (stopped) toast.error(`${stopped} Press Send to Grxnd on Moodle again to bring in the rest.`);
         else if (files.length) toast.success("Your files are in Grxnd");
      } catch (error) {
         toast.error(messageOf(error));
      } finally {
         busy.current = false;
         setProgress(null);
         await onChanged().catch(() => {});
      }
   }, [email, getFile, onChanged]);

   useEffect(() => {
      const tab: Window | null = window.opener;
      if (!tab) return;

      const onMessage = async (event: MessageEvent) => {
         if (event.source !== tab || event.data?.key !== bookmarkKey()) return;
         if (event.data.type === "file") waiting.current.get(event.data.id)?.(event.data);
         if (event.data.type !== "courses" || busy.current) return;

         const { site, courses } = event.data;
         if (typeof site !== "string" || !site.startsWith(`${event.origin}/`) && site !== event.origin) return;
         moodle.current = { tab, origin: event.origin };
         setReading(true);
         try {
            const { connections } = await lms("overview", {});
            const connectionId = connections.find(({ siteUrl }) => siteUrl === site)?.id ?? (await lms("start", { address: site, from: "website" })).connectionId;
            await lms("saveCourses", { connectionId, courses });
            await onCourses();
            void bringIn(connectionId); // nothing to do until they've chosen their courses
         } catch (error) {
            toast.error(messageOf(error));
         }
         setReading(false);
      };
      window.addEventListener("message", onMessage);
      tab.postMessage({ type: "grxnd-ready" }, "*"); // nothing private in it
      return () => window.removeEventListener("message", onMessage);
   }, [bringIn, onCourses]);

   // Leaving now would stop the files still coming in.
   useEffect(() => {
      if (!progress) return;
      const ask = (event: BeforeUnloadEvent) => event.preventDefault();
      window.addEventListener("beforeunload", ask);
      return () => window.removeEventListener("beforeunload", ask);
   }, [progress]);

   return { reading, progress, bringIn };
}
