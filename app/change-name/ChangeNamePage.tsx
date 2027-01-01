'use client'
import { FormEvent, useState } from "react"
import { Pencil } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { changeUserName } from "../actions/user"
import { useUser } from "@/hooks/useUser"
import { userNameProblem } from "@/lib/userName"
import AppWrapper from "@/components/AppWrapper/AppWrapper"
import BackToSettings from "@/components/BackToSettings/BackToSettings"
import Spacing from "@/components/Spacing/Spacing"
import { CustomSpinner } from "@/components/Spinner/Spinner"

export default function ChangeNamePage ({ currentName }: { currentName: string }) {
   const [name, setName] = useState(currentName ?? "")
   const [saving, setSaving] = useState(false)
   const [error, setError] = useState<string | null>(null)
   const { refreshUser } = useUser();
   const router = useRouter();

   async function saveName (e: FormEvent) {
      e.preventDefault();
      const problem = userNameProblem(name);
      setError(problem);
      if (problem) return;

      setSaving(true);
      const saved = await changeUserName(name).catch(() => false);
      if (saved) {
         // Home and the profile read the name from here.
         await refreshUser();
         toast.success("Changed Name");
         router.push("/settings");
      } else {
         setError("Failed to change your name");
         setSaving(false);
      }
   }

   return (
      <AppWrapper noNavbar>
         <BackToSettings />
         <Spacing size={2} />
         <div className="text-l bold-700 full dfb align-center justify-center gap-7">
            Change Name
         </div>
         <div className="text-xxs full pd-1 text-center mb-2">What should we call you?</div>

         {error && (
            <div className="text-xxs bold-600 error text-center full pd-1 mb-1">{error}</div>
         )}

         <form className="box full dfb column align-center" onSubmit={saveName}>
            <div className="box full mw-600 pd-05">
               <input
                  type="text"
                  className="xxs full pd-12 pdx-2"
                  placeholder="Your Name"
                  aria-label="Your name"
                  autoComplete="name"
                  value={name} onChange={(e) => setName(e.target.value)}
               />
            </div>
            <div className="box full mw-600 pd-05">
               <button type="submit" className="xxs pd-12 full" disabled={saving}>
                  {saving && <CustomSpinner color="#fff" size={17} />} Save <Pencil size={17} />
               </button>
            </div>
         </form>
      </AppWrapper>
   )
}
