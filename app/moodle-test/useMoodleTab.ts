'use client'
import { useCallback, useEffect, useRef, useState } from "react"
import { MoodleImport, bookmarkKey, forgetImport, loadImport, readImport, saveImport } from "@/lib/lms/moodleImport"
import type { FileAnswer } from "./ImportedCourses"

/** Talks to the Moodle tab that opened this one with the Send to Grxnd button. */
export function useMoodleTab (userid: string, onArrived: () => void) {
   const [imported, setImported] = useState<MoodleImport | null>(null);
   const waiting = useRef(new Map<number, (answer: FileAnswer) => void>());
   const moodleOrigin = useRef<string | null>(null);
   const arrived = useRef(onArrived);
   arrived.current = onArrived;

   const reload = useCallback(() => setImported(loadImport(userid)), [userid]);

   useEffect(() => {
      reload();
      const moodleTab: Window | null = window.opener;
      if (!moodleTab) return;

      const onMessage = (event: MessageEvent) => {
         if (event.source !== moodleTab || event.data?.key !== bookmarkKey()) return;
         if (event.data.type === "moodle-courses") {
            const data = readImport(event.data, event.origin);
            if (!data) return;
            moodleOrigin.current = event.origin;
            saveImport(userid, data);
            setImported(data);
            arrived.current();
         }
         if (event.data.type === "moodle-files") {
            waiting.current.get(event.data.id)?.(event.data);
            waiting.current.delete(event.data.id);
         }
      };
      window.addEventListener("message", onMessage);
      moodleTab.postMessage({ type: "grxnd-ready" }, "*"); // nothing private in it
      return () => window.removeEventListener("message", onMessage);
   }, [userid, reload]);

   const getFiles = useCallback((id: number): Promise<FileAnswer> => {
      const moodleTab: Window | null = window.opener;
      if (!moodleTab || moodleTab.closed || !moodleOrigin.current) {
         return Promise.resolve({ problem: "Your Moodle tab isn't connected any more. Press Send to Grxnd on Moodle again." });
      }
      return new Promise(resolve => {
         const timer = setTimeout(() => {
            waiting.current.delete(id);
            resolve({ problem: "Moodle didn't answer. Press Send to Grxnd on Moodle again." });
         }, 60_000);
         waiting.current.set(id, answer => { clearTimeout(timer); resolve(answer); });
         moodleTab.postMessage({ type: "grxnd-get", key: bookmarkKey(), id }, moodleOrigin.current!);
      });
   }, []);

   const forget = useCallback(() => {
      forgetImport(userid);
      setImported(null);
   }, [userid]);

   return { imported, getFiles, forget, reload };
}
