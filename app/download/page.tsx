import "@/components/LandingPage/landing.css"
import "./download.css"
import { Brand, links } from "@/components/LandingPage/Brand";
import Highlands from "@/components/LandingPage/Highlands";
import WavingBook from "@/components/WavingBook/WavingBook";
import { pageMetadata } from "@/lib/seo";
import AppStoreHelp from "./AppStoreHelp";

export const metadata = pageMetadata({
   title: "Download the app",
   description: "Get Grxnd on your iPhone. A daily study plan with notes, quizzes and flashcards on your exact topics. Free to download.",
   path: "/download",
});

/** Where the link in an Instagram DM leads, so most people see it in Instagram's own browser on a phone. */
export default function DownloadPage () {
   return (
      <main className="lp download">
         <section className="lp-hero download-hero">
            <div className="lp-hero-scene"><Highlands /></div>
            <div className="download-top"><Brand /></div>
            <div className="download-body">
               <div className="download-book"><WavingBook /></div>
               <h1>Feel exam ready, <em>one tap away.</em></h1>
               <p className="download-lead">A daily study plan with notes, quizzes and flashcards on your exact topics.</p>
               <div className="download-buttons">
                  {/* Opens in the same tab on purpose: Instagram's browser can lose links that open a new one */}
                  <a href={links.appStore}><img src="/app-store-badge.svg" alt="Download on the App Store" width={203} height={68} /></a>
                  <p className="download-soon"><GooglePlayLogo /> <span><small>Coming soon on</small> Google Play</span></p>
               </div>
               <AppStoreHelp />
               <p className="download-web">On Android or a computer? <a href={links.signup}>Use Grxnd online</a></p>
            </div>
         </section>
      </main>
   )
}

function GooglePlayLogo () {
   return <svg width="31" height="34" viewBox="0 0 256 283" aria-hidden="true">
      <path fill="#EA4335" d="M119.553 134.916 1.06 259.061a31.6 31.6 0 0 0 47.062 19.071l133.327-75.934-61.896-67.282Z" />
      <path fill="#FBBC04" d="m239.37 113.814-57.657-33.023-64.897 56.951 65.162 64.279 57.216-32.67a31.6 31.6 0 0 0 0-55.537h.176Z" />
      <path fill="#4285F4" d="M1.06 23.487A30.6 30.6 0 0 0 0 31.61v219.327a32.3 32.3 0 0 0 1.06 8.124l122.555-120.966L1.06 23.487Z" />
      <path fill="#34A853" d="m120.436 141.274 61.278-60.483L48.563 4.503A32.8 32.8 0 0 0 32.051 0C17.644-.028 4.978 9.534 1.06 23.399l119.376 117.875Z" />
   </svg>
}
