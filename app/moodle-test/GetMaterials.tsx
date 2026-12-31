'use client'
import { useEffect, useRef, useState } from "react"
import { BookMarked, ExternalLink } from "lucide-react"
import { bookmarkKey } from "@/lib/lms/moodleImport"
import { moodleBookmark } from "@/lib/lms/moodleReader"

export default function GetMaterials ({ siteUrl }: { siteUrl: string }) {
   const bookmark = useRef<HTMLAnchorElement>(null);
   const [clicked, setClicked] = useState(false);

   // React won't put a javascript: address on a link itself.
   useEffect(() => {
      bookmark.current?.setAttribute("href", moodleBookmark(window.location.origin, bookmarkKey()));
   }, []);

   return (
      <div>
         <p>Bring in your full course names and materials straight from your Moodle.</p>
         <ol className="moodle-steps">
            <li>
               Press <b>Ctrl + Shift + B</b> to show your bookmarks bar (<b>⌘ + Shift + B</b> on a Mac), then drag this button onto it
               <a
                  ref={bookmark} className="moodle-bookmark" draggable
                  onClick={(e) => { e.preventDefault(); setClicked(true); }}
               >
                  <BookMarked size={17} /> Send to Grxnd
               </a>
               {clicked && <span className="moodle-small" role="status">Drag it up to your bookmarks bar instead of clicking it here.</span>}
            </li>
            <li><a href={`${siteUrl}/my/`} target="_blank" rel="noopener noreferrer">Open your Moodle <ExternalLink size={14} /></a> and sign in</li>
            <li>On Moodle, press <b>Send to Grxnd</b> in your bookmarks bar</li>
         </ol>
      </div>
   )
}
