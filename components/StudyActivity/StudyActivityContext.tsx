"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";

export type StudyActivity = {
   launchId: string;
   noteid?: string;
   type: StudyTask["type"];
   subjectInformation: string;
   topic: string;
   /** What the plan wants from this task. */
   settings?: Pick<StudyTask, "openId" | "simple" | "questions" | "difficult" | "purpose">;
   planTask?: {
      planId?: string;
      sessionId?: string;
      taskId?: string;
      sourceId?: string;
      studyDay: string;
   }
};

type Launch = Omit<StudyActivity, "launchId" | "pathname">;
type State = {
   activity: StudyActivity | null;
   startActivity: (input: Launch) => void;
   clearActivity: (launchId: string) => void;
};
const Context = createContext<State | null>(null);

export function StudyActivityProvider({ children }: { children: ReactNode; }) {
   const pathname = usePathname();
   const [activity, setActivity] = useState<StudyActivity | null>(null);
   const urlMatch = { notes: "note", flashcards: "flashcards", quiz: "quiz", fitb: "fill-in-the-blank" }

   const startActivity = useCallback((input: Launch) => {
      setActivity({ ...input, launchId: crypto.randomUUID() });
   }, []);

   const clearActivity = useCallback((id: string) => {
      setActivity(current => current?.launchId === id ? null : current);
   }, []);

   useEffect(() => {
      if (!pathname.includes(urlMatch[activity?.type!])) {
         clearActivity(activity?.launchId!)
      }
   }, [pathname])

   return <Context.Provider value={{ activity, startActivity, clearActivity }}>{children}</Context.Provider>;
}

export function useStudyActivity() {
   const value = useContext(Context);
   if (!value) throw Error("Wrap this page in ActivityProvider");
   return value;
}