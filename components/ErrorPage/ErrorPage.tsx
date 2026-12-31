'use client'
import "@/styles/app.css"
import { useEffect } from "react";
import { House, RotateCcw } from "lucide-react";
import { reportError } from "@/lib/activity";
import { TryAgainLoader } from "@/components/Onboarding/GrxndOnboardingLoaders";

/** Shown instead of a page that crashed. */
export default function ErrorPage ({ error, retry }: { error: unknown; retry: () => void }) {
   useEffect(() => {
      // An error with a digest happened on the server, which has already saved it.
      const fromServer = typeof error === "object" && error !== null && "digest" in error && Boolean(error.digest);
      if (!fromServer) reportError(error, "crash");
   }, [error]);

   return (
      <div className="box full dfb column align-center justify-center gap-10 pdx-2" style={{ minHeight: "100dvh" }}>
         <div className="box full dfb justify-center"><TryAgainLoader size={130} /></div>
         <div className="text-xl full bold-700 text-center accent-color-gradient-dark-text">Something went wrong</div>
         <div className="text-xs full text-center">Sorry about that. Your saved work is safe.</div>
         <div className="box full dfb align-center justify-center gap-10 wrap pd-1">
            <button className="xxs pd-14 pdx-2 fit accent-hover radius-20" onClick={() => retry()}><RotateCcw size={17} /> Try Again</button>
            <button className="xxs pd-14 pdx-2 fit tiny-shadow radius-20" onClick={() => window.location.assign("/home")}><House size={17} /> Home</button>
         </div>
      </div>
   )
}
