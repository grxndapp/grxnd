'use client'
import { FormEvent, useState } from "react"
import { ChevronRight, GraduationCap, Upload } from "lucide-react"
import { messageOf } from "@/lib/lms/client"
import { LmsUni, lmsPlatforms } from "@/lib/lms/types"
import { CustomSpinner } from "@/components/Spinner/Spinner"

type PickUniProps = {
   unis: LmsUni[];
   onPick: (uni: { uniId?: string; address?: string }) => Promise<void>;
   onUpload: () => void;
}

export default function PickUni ({ unis, onPick, onUpload }: PickUniProps) {
   const [search, setSearch] = useState("");
   const [address, setAddress] = useState("");
   const [other, setOther] = useState(false);
   const [notYet, setNotYet] = useState<LmsUni | null>(null);
   const [busy, setBusy] = useState<string | null>(null);
   const [error, setError] = useState<string | null>(null);
   const found = unis.filter(uni => uni.name.toLowerCase().includes(search.trim().toLowerCase()));

   async function pick (key: string, uni: { uniId?: string; address?: string }) {
      setBusy(key);
      setError(null);
      try { await onPick(uni); } catch (problem) { setError(messageOf(problem)); }
      setBusy(null);
   }

   return (<>
      <div className="text-xl bold-700 full accent-color-gradient-dark-text">Get your lectures into Grxnd</div>
      <div className="text-xxs grey-5 full">Connect your uni and we'll bring them in, or upload them yourself.</div>

      <button className="connect-row connect-upload" onClick={onUpload}>
         <span className="connect-icon"><Upload size={20} /></span>
         <span className="connect-row-text"><b>Upload a lecture</b><span>Pick a file from your computer</span></span>
         <ChevronRight size={20} />
      </button>

      <div className="text-sm bold-700 full mt-2 mb-1">Connect your uni</div>
      {error && <div className="connect-error" role="alert">{error}</div>}
      <input
         type="text" className="xxs pd-15 pdx-2 radius-20 full" placeholder="Search for your uni" aria-label="Search for your uni"
         value={search} onChange={e => setSearch(e.target.value)}
      />
      <div className="connect-list">
         {found.map(uni => (
            <button
               key={uni.id} className="connect-row" disabled={busy !== null}
               onClick={() => { setError(null); setNotYet(uni.ready ? null : uni); if (uni.ready) pick(uni.id, { uniId: uni.id }); }}
            >
               <span className="connect-icon"><GraduationCap size={20} /></span>
               <span className="connect-row-text">
                  <b>{uni.name}</b>
                  {notYet?.id === uni.id
                     ? <span role="status">Grxnd can't connect to {lmsPlatforms[uni.platform].name} yet. You can still upload your lectures.</span>
                     : <span>{uni.ready ? lmsPlatforms[uni.platform].name : "Not ready yet"}</span>}
               </span>
               {busy === uni.id ? <CustomSpinner size={20} color="var(--accent-color)" /> : uni.ready && <ChevronRight size={20} />}
            </button>
         ))}
      </div>

      {other ? (
         <form className="connect-card" onSubmit={(e: FormEvent) => { e.preventDefault(); pick("other", { address }); }}>
            <label htmlFor="uni-address">Your uni's Moodle address</label>
            <p>Open Moodle the way you normally do and copy the address from the top of the page.</p>
            <input
               id="uni-address" className="xxs full pd-14 pdx-2 radius-20" placeholder="moodle.youruni.ac.uk" inputMode="url"
               autoCapitalize="none" autoCorrect="off" spellCheck={false} value={address} onChange={e => setAddress(e.target.value)}
            />
            <button type="submit" className="xs pd-15 full radius-20 accent-hover" disabled={busy !== null || !address.trim()}>
               {busy === "other" && <CustomSpinner color="#fff" size={17} />} Continue
            </button>
         </form>
      ) : (
         <button className="xxs pd-14 full radius-20 outline-black tiny-shadow" onClick={() => setOther(true)}>My uni uses Moodle but isn't here</button>
      )}
   </>)
}
