'use client'
import { useCallback, useEffect, useRef, useState } from "react"
import { RefreshCw } from "lucide-react"
import { disconnectMoodle, getMoodleHandIns, getMoodleWork } from "@/app/actions/moodle"
import { MoodleAssignment, MoodleConnection, MoodleCourse, MoodleHandIn } from "@/lib/lms/moodleTypes"
import { formatMilliseconds } from "@/utils/date"
import { MoodleImport } from "@/lib/lms/moodleImport"
import LoadingCard from "@/components/Card/LoadingCard"
import GetMaterials from "./GetMaterials"
import ImportedCourses, { FileAnswer } from "./ImportedCourses"

type MoodleWorkProps = {
   connection: MoodleConnection;
   imported: MoodleImport | null;
   getFiles: (id: number) => Promise<FileAnswer>;
   onDisconnected: (message?: string) => void;
}

type Work = { courses: MoodleCourse[]; assignments: MoodleAssignment[]; loadedAt: number };
type HandIns = Record<number, MoodleHandIn>;

const BATCH = 8; // the most getMoodleHandIns answers at once
const stateNames = { todo: "Not handed in", draft: "Draft", submitted: "Handed in", marked: "Marked" };

function groupAssignments (assignments: MoodleAssignment[], handIns: HandIns, now: number, calendarOnly: boolean) {
   const rows = assignments.map(assignment => {
      const handIn: MoodleHandIn | undefined = handIns[assignment.id];
      const dueAt = Math.max(assignment.dueAt ?? 0, handIn?.extendedTo ?? 0) || null;
      return { ...assignment, handIn, dueAt, done: handIn?.state === "submitted" || handIn?.state === "marked" };
   });
   const soonest = (a: { dueAt: number | null }, b: { dueAt: number | null }) => (a.dueAt ?? 0) - (b.dueAt ?? 0);
   const latest = (a: { dueAt: number | null }, b: { dueAt: number | null }) => soonest(b, a);
   const upcoming = (row: { dueAt: number | null }) => row.dueAt !== null && row.dueAt >= now;
   if (calendarOnly) return [
      { title: "Coming up", rows: rows.filter(row => !row.otherDate && upcoming(row)).sort(soonest) },
      { title: "Other dates", rows: rows.filter(row => row.otherDate && upcoming(row)).sort(soonest) },
      { title: "Earlier", rows: rows.filter(row => !upcoming(row)).sort(latest) },
   ].filter(group => group.rows.length > 0);

   const open = rows.filter(row => !row.done);
   return [
      { title: "Coming up", rows: open.filter(row => row.dueAt && row.dueAt >= now).sort(soonest) },
      { title: "No due date", rows: open.filter(row => !row.dueAt) },
      { title: "Past due", rows: open.filter(row => row.dueAt && row.dueAt < now).sort(latest) },
      { title: "Done", rows: rows.filter(row => row.done).sort(latest) },
   ].filter(group => group.rows.length > 0);
}

export default function MoodleWork ({ connection, imported, getFiles, onDisconnected }: MoodleWorkProps) {
   const [work, setWork] = useState<Work | null>(null);
   const [handIns, setHandIns] = useState<HandIns | null>(null);
   const [error, setError] = useState<string | null>(null);
   const [loading, setLoading] = useState(true);
   const [tab, setTab] = useState<"assignments" | "courses">("assignments");
   const latestLoad = useRef(0);
   // The calendar only has course codes, so use the full names once they've been brought in.
   const fullNames = new Map(imported?.courses.map(course => [course.code, course.name]));
   const disconnected = useRef(onDisconnected);
   disconnected.current = onDisconnected;

   const load = useCallback(async () => {
      const thisLoad = ++latestLoad.current;
      const stale = () => thisLoad !== latestLoad.current;
      setLoading(true);
      setError(null);
      try {
         const result = await getMoodleWork();
         if (stale()) return;
         if (!result.ok) {
            if (result.disconnected) return disconnected.current(result.message);
            return setError(result.message);
         }
         setWork({ courses: result.courses, assignments: result.assignments, loadedAt: Date.now() });

         // Shown all together at the end, so assignments don't jump between groups while this runs.
         const ids = result.assignments.filter(assignment => assignment.handInOnline).map(assignment => assignment.id);
         const answers: HandIns = {};
         for (let i = 0; i < ids.length; i += BATCH) {
            const batch = await getMoodleHandIns(ids.slice(i, i + BATCH));
            if (stale()) return;
            if (batch.ok) batch.handIns.forEach(handIn => { answers[handIn.id] = handIn; });
            else if (batch.disconnected) return disconnected.current(batch.message);
         }
         setHandIns(answers);
      } catch {
         if (!stale()) setError("Something went wrong. Try again in a minute.");
      } finally {
         if (!stale()) setLoading(false);
      }
   }, []);

   useEffect(() => {
      void load();
      return () => { latestLoad.current++; };
   }, [load]);

   async function disconnect () {
      latestLoad.current++;
      await disconnectMoodle();
      onDisconnected();
   }

   return (<>
      <div className="moodle-header">
         <div>
            <h1>{connection.siteName}</h1>
            {connection.studentName && <p>{connection.studentName}</p>}
         </div>
         <div className="moodle-header-buttons">
            <button className="grey xxxs no-shadow" onClick={load} disabled={loading} aria-label="Refresh">
               <RefreshCw size={16} className={loading ? "moodle-spin" : ""} />
            </button>
            <button className="grey xxxs no-shadow" onClick={disconnect}>Disconnect</button>
         </div>
      </div>

      {error && <div className="moodle-error" role="alert">{error}</div>}

      {!work && loading && [1, 2, 3].map(row => (
         <div key={row} style={{ marginBottom: 12 }}><LoadingCard styles={{ width: "100%", height: "72px" }} /></div>
      ))}

      {work && connection.calendarOnly && (
         <p className="moodle-small moodle-note">This comes from your Moodle calendar, so it shows dates from this month onwards. It can't show marks or what you've handed in.</p>
      )}

      {work && (<>
         <div className="moodle-tabs" role="tablist">
            <button role="tab" aria-selected={tab === "assignments"} onClick={() => setTab("assignments")}>{connection.calendarOnly ? "Dates" : "Assignments"} {work.assignments.length}</button>
            <button role="tab" aria-selected={tab === "courses"} onClick={() => setTab("courses")}>Courses {imported?.courses.length ?? work.courses.length}</button>
         </div>

         {tab === "assignments" && (<>
            {!work.assignments.length && <p className="moodle-empty">{connection.calendarOnly ? "There's nothing on your Moodle calendar right now." : "You haven't been given any assignments on Moodle yet."}</p>}
            {groupAssignments(work.assignments, handIns ?? {}, work.loadedAt, connection.calendarOnly).map(group => (
               <section key={group.title}>
                  <h2>{group.title}</h2>
                  <div className="moodle-list">
                     {group.rows.map(row => (
                        <a key={row.id} className="moodle-row" href={row.url} target="_blank" rel="noopener noreferrer">
                           <div>
                              <b>{row.name}</b>
                              <span>{fullNames.get(row.courseName) ?? row.courseName}</span>
                           </div>
                           <div className="moodle-row-end">
                              {row.dueAt && <span>{formatMilliseconds(row.dueAt, false, true, true)}</span>}
                              {row.handIn && <span className={`moodle-state ${row.handIn.state}`}>{row.handIn.mark ?? stateNames[row.handIn.state]}</span>}
                              {!row.handInOnline && !connection.calendarOnly && <span className="moodle-state">Not handed in online</span>}
                              {row.handInOnline && !handIns && loading && <span className="moodle-state">Checking</span>}
                           </div>
                        </a>
                     ))}
                  </div>
               </section>
            ))}
         </>)}

         {tab === "courses" && imported && <div className="moodle-tab-page"><ImportedCourses courses={imported.courses} getFiles={getFiles} /></div>}

         {tab === "courses" && !imported && (<>
            {connection.calendarOnly && <div className="moodle-tab-page"><GetMaterials siteUrl={connection.siteUrl} /></div>}
            {!work.courses.length && <p className="moodle-empty">{connection.calendarOnly ? "None of your courses have dates on your calendar." : "You aren't enrolled on any courses on Moodle yet."}</p>}
            <div className="moodle-list">
               {work.courses.map(course => (
                  <a key={course.id} className="moodle-row" href={course.url} target="_blank" rel="noopener noreferrer">
                     <div>
                        <b>{course.name}</b>
                        {course.code !== course.name && <span>{course.code}</span>}
                     </div>
                     <div className="moodle-row-end">
                        <span>{course.assignments} {connection.calendarOnly ? "date" : "assignment"}{course.assignments === 1 ? "" : "s"}</span>
                        {course.endsAt && course.endsAt < work.loadedAt && <span className="moodle-state">Ended</span>}
                     </div>
                  </a>
               ))}
            </div>
         </>)}
      </>)}
   </>)
}
