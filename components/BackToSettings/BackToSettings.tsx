'use client'
import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

/** Goes at the top of the pages that open from Account Settings. */
export default function BackToSettings () {
   const router = useRouter();
   return (
      <div className="box full pd-05 mb-1">
         <button type="button" className="xxxs pd-12 pdx-2 radius-20 outline-black tiny-shadow" onClick={() => router.push("/settings")}>
            <ArrowLeft size={17} /> Back to Settings
         </button>
      </div>
   )
}
