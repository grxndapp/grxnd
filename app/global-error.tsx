'use client'
import "@/styles/global.css"
import ErrorPage from "@/components/ErrorPage/ErrorPage";
import { MonaSansFont } from "./fonts";

// Only used when the layout itself crashes, so it needs its own html and body.
export default function GlobalError (props: { error: unknown; retry: () => void }) {
   return (
      <html lang="en">
         <body className={MonaSansFont.className}><ErrorPage {...props} /></body>
      </html>
   )
}
