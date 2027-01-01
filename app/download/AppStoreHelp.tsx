"use client";
import { useRef, useState } from "react";
import { Check, Copy, Ellipsis, X } from "lucide-react";
import { Arrow, links } from "@/components/LandingPage/Brand";
import { SITE_URL } from "@/lib/seo";

const page = `${SITE_URL}/download`;
// Two ways to ask for Safari from inside another app. Instagram has been known to block the first, but has its own.
const openInSafari = `x-safari-${page}`;
const openFromInstagram = `instagram://extbrowser/?url=${encodeURIComponent(page)}`;

/** Instagram's browser sometimes shows a blank page instead of the App Store. This is the way round it. */
export default function AppStoreHelp () {
   const sheet = useRef<HTMLDialogElement>(null);
   const [safariLink, setSafariLink] = useState(openInSafari);
   const [copied, setCopied] = useState<"" | "yes" | "no">("");

   async function copy () {
      try {
         await navigator.clipboard.writeText(links.appStore);
         setCopied("yes");
      } catch {
         setCopied("no");
      }
   }

   function open () {
      setCopied("");
      setSafariLink(navigator.userAgent.includes("Instagram") ? openFromInstagram : openInSafari);
      sheet.current?.showModal();
   }

   return <>
      <button type="button" className="download-help" onClick={open}>App Store not opening?</button>
      {/* A tap on the dialog itself, not on what's inside it, is a tap on the dark part around it */}
      <dialog ref={sheet} className="download-sheet" aria-labelledby="download-help-title" onClick={e => { if (e.target === e.currentTarget) sheet.current?.close() }}>
         <div className="download-sheet-body">
            <button type="button" className="download-close" aria-label="Close" onClick={() => sheet.current?.close()}><X size={20} /></button>
            <h2 id="download-help-title">Open this page in your browser</h2>
            <p>Instagram sometimes blocks the App Store. This gets round it:</p>
            <ol>
               <li>Tap the <Ellipsis size={20} role="img" aria-label="three dots" /> menu at the top of the screen.</li>
               <li>Choose <strong>Open in browser</strong>.</li>
               <li>Tap the download button again.</li>
            </ol>
            <a className="lp-button" href={safariLink}>Try opening Safari <Arrow /></a>
            <button type="button" className="lp-button lp-button-light" onClick={copy}>
               {copied === "yes" ? <><Check size={19} /> Link copied</> : <><Copy size={18} /> Copy App Store link</>}
            </button>
            <p className="download-note" role="status">
               {copied === "yes" && "Now paste it into Safari."}
               {copied === "no" && <>That didn’t copy. Press and hold this link instead: <span>{links.appStore}</span></>}
               {!copied && "Or search for Grxnd in the App Store."}
            </p>
         </div>
      </dialog>
   </>
}
