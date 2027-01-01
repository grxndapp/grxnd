import "../connect.css";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { GrxndLogo } from "@/components/Icons/Icon";
import { SHOW_CONNECT_UNI } from "@/lib/lms/show";
import { APP_STORE_LINK, OPEN_APP_LINK } from "./links";

export const metadata: Metadata = { title: "Connect your uni", robots: { index: false } };

/** Where the code on the Connect page (public/connect-app-qr.svg) leads, so it also works without the app installed. */
export default function OpenInApp () {
   if (!SHOW_CONNECT_UNI) notFound();
   return (
      <main className="connect-open-app">
         <GrxndLogo size={72} />
         <h1 className="text-l bold-700 text-center accent-color">Connect your uni in the app</h1>
         <p className="text-xxs grey-5 text-center">Use the same Grxnd account you're using on the website.</p>
         <a className="connect-link" href={OPEN_APP_LINK}>Open the Grxnd app</a>
         <a className="connect-link second" href={APP_STORE_LINK}>Get the app</a>
      </main>
   )
}
