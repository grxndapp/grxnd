'use client'
import "@/app/connect/connect.css"
import Link from "next/link"
import { ExternalLink, Eye, FileText, Link2, NotebookPen, RefreshCw } from "lucide-react"
import type { LmsMaterial, LmsRequests } from "@/lib/lms/types"
import AppWrapper from "@/components/AppWrapper/AppWrapper"
import BackpackBreadcrumb from "@/components/BackpackBreadcrumb/BackpackBreadcrumb"
import Spacing from "@/components/Spacing/Spacing"

export default function CoursePage ({ course, siteName, materials }: LmsRequests["course"]["output"]) {
   const sections = [...new Set(materials.map(item => item.section))];
   const waiting = materials.filter(item => item.kind !== "link" && !item.ready && !item.problem).length;

   return (
      <AppWrapper>
         <div className="box full h-full">
            <BackpackBreadcrumb startingBackpack links={[{ label: "Your uni", link: "/connect" }]} />
            <div className="connect-page">
               <div className="text-xl bold-700 full accent-color-gradient-dark-text">{course.name}</div>
               <div className="text-xxs grey-5 full">From {siteName}. Pick a file to turn it into notes.</div>
               {waiting > 0 && (
                  <Link className="connect-link second" href="/connect"><RefreshCw size={17} /> {waiting === 1 ? "1 file is" : `${waiting} files are`} still to come. Get new files</Link>
               )}
               {materials.length === 0 && <div className="connect-card"><p>There's nothing in this course yet. When your lecturer adds files, they'll show up here.</p></div>}
               {sections.map(section => (
                  <div key={section} className="connect-list">
                     {section && <div className="text-xxs bold-600 full">{section}</div>}
                     {materials.filter(item => item.section === section).map(item => <CourseFile key={item.id} item={item} notesUrl={`${course.subjectPageUrl}/make-note?material=${item.id}`} />)}
                  </div>
               ))}
            </div>
            <Spacing size={4} />
         </div>
      </AppWrapper>
   )
}

function CourseFile ({ item, notesUrl }: { item: LmsMaterial; notesUrl: string }) {
   const link = item.kind === "link";
   return (
      <div className="course-file">
         <span className="connect-icon">{link ? <Link2 size={20} /> : <FileText size={20} />}</span>
         <span className="connect-row-text">
            <b>{item.name}</b>
            {item.problem ? <span>{item.problem}</span> : !link && !item.ready && <span>Not in Grxnd yet</span>}
         </span>
         <span className="course-file-buttons">
            {item.ready ? (<>
               <a href={`/api/lms/file/${item.id}`} target="_blank" rel="noopener"><Eye size={17} /> Open</a>
               <Link className="main" href={notesUrl}><NotebookPen size={17} /> Make notes</Link>
            </>) : /^https?:\/\//.test(item.url) && (
               <a href={item.url} target="_blank" rel="noopener noreferrer"><ExternalLink size={17} /> Open {link ? "link" : "on Moodle"}</a>
            )}
         </span>
      </div>
   )
}
