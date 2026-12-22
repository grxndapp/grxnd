import "./LegalPage.css";
import Link from "next/link";
import type { ReactNode } from "react";

/** Plain text page used by /privacy and /terms. The phone app and the App Store link to both. */
export default function LegalPage ({ title, updated, children }: { title: string, updated: string, children: ReactNode }) {
   return (
      <main className="legal-page">
         <Link href="/">Grxnd</Link>
         <h1>{title}</h1>
         <p className="legal-date">Last updated {updated}</p>
         {children}
      </main>
   );
}
