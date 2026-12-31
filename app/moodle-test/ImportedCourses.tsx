'use client'
import { useEffect, useState } from "react"
import { ChevronDown, Download } from "lucide-react"
import { ImportedCourse, ImportedItem } from "@/lib/lms/moodleImport"
import { CustomSpinner } from "@/components/Spinner/Spinner"

export type MoodleFile = { name: string; type: string; data: ArrayBuffer };
export type FileAnswer = { files?: MoodleFile[]; problem?: string };

type ImportedCoursesProps = {
   courses: ImportedCourse[];
   /** Asks the open Moodle tab for a material. */
   getFiles: (id: number) => Promise<FileAnswer>;
}

type Fetched = { state: "loading" } | { state: "problem"; message: string } | { state: "ready"; files: { name: string; size: number; url: string }[] };

const typeNames: Record<string, string> = {
   resource: "File", folder: "Folder", page: "Page", url: "Link", book: "Book", assign: "Assignment", quiz: "Quiz", forum: "Forum",
};
const materials = ["resource", "folder", "page", "book", "url"];
const canBringIn = ["resource", "folder", "page"];
const typeName = (type: string) => typeNames[type] ?? type.charAt(0).toUpperCase() + type.slice(1);
const fileSize = (bytes: number) => bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export default function ImportedCourses ({ courses, getFiles }: ImportedCoursesProps) {
   const [open, setOpen] = useState<number | null>(null);
   const [fetched, setFetched] = useState<Record<number, Fetched>>({});

   async function bringIn (item: ImportedItem) {
      const set = (value: Fetched) => setFetched(all => ({ ...all, [item.id]: value }));
      set({ state: "loading" });
      const answer = await getFiles(item.id);
      if (!answer.files?.length) return set({ state: "problem", message: answer.problem ?? "There's no file here to bring in." });
      set({ state: "ready", files: answer.files.map(file => ({
         name: file.name, size: file.data.byteLength, url: URL.createObjectURL(new Blob([file.data], { type: "application/octet-stream" })),
      })) });
   }

   // Let go of the files when leaving the page.
   const [links] = useState(() => new Set<string>());
   Object.values(fetched).forEach(entry => { if (entry.state === "ready") entry.files.forEach(file => links.add(file.url)); });
   useEffect(() => () => links.forEach(link => URL.revokeObjectURL(link)), [links]);

   return (
      <div className="moodle-courses">
         {courses.map(course => {
            const count = course.sections.flatMap(section => section.items).filter(item => materials.includes(item.type)).length;
            return (
               <div key={course.id} className="moodle-list">
                  <button className="moodle-course" aria-expanded={open === course.id} onClick={() => setOpen(open === course.id ? null : course.id)}>
                     <div>
                        <b>{course.name}</b>
                        <span>{course.failed ? "Moodle wouldn't open this course" : `${count} ${count === 1 ? "material" : "materials"}`}</span>
                     </div>
                     <ChevronDown size={20} />
                  </button>
                  {open === course.id && course.sections.map((section, index) => (
                     <section key={index}>
                        <h3>{section.name}</h3>
                        {section.items.map(item => {
                           const entry = fetched[item.id];
                           return (
                              <div key={item.id} className="moodle-item">
                                 <div>
                                    <a href={item.url} target="_blank" rel="noopener noreferrer">{item.name}</a>
                                    <span>{typeName(item.type)}</span>
                                    {entry?.state === "problem" && <span className="moodle-item-problem" role="alert">{entry.message}</span>}
                                    {entry?.state === "ready" && entry.files.map(file => (
                                       <a key={file.url} className="moodle-file" href={file.url} download={file.name}><Download size={14} /> {file.name} ({fileSize(file.size)})</a>
                                    ))}
                                 </div>
                                 {canBringIn.includes(item.type) && entry?.state !== "ready" && (
                                    <button className="grey xxxs no-shadow" disabled={entry?.state === "loading"} onClick={() => bringIn(item)}>
                                       {entry?.state === "loading" && <CustomSpinner size={14} />} Bring in
                                    </button>
                                 )}
                              </div>
                           )
                        })}
                     </section>
                  ))}
               </div>
            )
         })}
      </div>
   )
}
