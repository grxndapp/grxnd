'use client'
import { FormEvent, useEffect, useState } from "react"
import { ArrowLeft, ExternalLink } from "lucide-react"
import { connectMoodleWithCalendar, connectMoodleWithLink, connectMoodleWithPassword, findMoodle } from "@/app/actions/moodle"
import { MOODLE_LINK_SCHEME, MoodleSite } from "@/lib/lms/moodleTypes"
import GetMaterials from "./GetMaterials"
import { CustomSpinner } from "@/components/Spinner/Spinner"

type ConnectMoodleProps = {
   startError: string | null;
   onConnected: () => void;
}

export default function ConnectMoodle ({ startError, onConnected }: ConnectMoodleProps) {
   const [address, setAddress] = useState("");
   const [found, setFound] = useState<{ site: MoodleSite; signInUrl: string } | null>(null);
   const [username, setUsername] = useState("");
   const [password, setPassword] = useState("");
   const [link, setLink] = useState("");
   const [opened, setOpened] = useState(false);
   const [busy, setBusy] = useState(false);
   const [error, setError] = useState<string | null>(startError);

   useEffect(() => setError(startError), [startError]);

   async function submit<T extends { ok: boolean; message?: string }> (e: FormEvent, action: () => Promise<T>, done: (result: T) => void) {
      e.preventDefault();
      setBusy(true);
      setError(null);
      try {
         const result = await action();
         if (result.ok) done(result);
         else setError(result.message ?? null);
      } catch {
         setError("Something went wrong. Try again in a minute.");
      }
      setBusy(false);
   }

   function showSite (result: { site: MoodleSite; signInUrl: string }) {
      setFound(result);
      if (!result.site.browser) return;
      // Asks the browser to bring Moodle's sign-in link back to Grxnd. This has to happen before the
      // school's page opens on top. Safari can't do it, so there's a paste box too.
      try {
         navigator.registerProtocolHandler?.(MOODLE_LINK_SCHEME, `${window.location.origin}/moodle-test/return#link=%s`);
      } catch { /* the paste box still works */ }
   }

   const errorBox = error && <div className="moodle-error" role="alert">{error}</div>;

   if (!found) return (
      <form className="moodle-connect" onSubmit={(e) => submit(e, () => findMoodle(address), (result) => { if (result.ok) showSite(result); })}>
         <h1>Connect your Moodle</h1>
         <p>See your courses and assignments in Grxnd.</p>
         {errorBox}
         <label htmlFor="moodle-address">Your school's Moodle address</label>
         <input
            id="moodle-address" className="xxs full pd-12 pdx-2" placeholder="moodle.yourschool.ac.uk"
            inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false}
            value={address} onChange={(e) => setAddress(e.target.value)}
         />
         <button type="submit" className="xxs pd-12 full" disabled={busy || !address.trim()}>
            {busy && <CustomSpinner color="#fff" size={17} />} Continue
         </button>
      </form>
   )

   const { site, signInUrl } = found;
   return (
      <div className="moodle-connect">
         <button className="moodle-back" onClick={() => { setFound(null); setOpened(false); setPassword(""); setLink(""); setError(null); }}>
            <ArrowLeft size={17} /> Change school
         </button>
         <h1>{site.name}</h1>
         {errorBox}

         {site.calendarOnly && (<>
            <GetMaterials siteUrl={site.url} />
            <details className="moodle-more">
            <summary>Add your deadlines too</summary>
            <form onSubmit={(e) => submit(e, () => connectMoodleWithCalendar(link), onConnected)}>
               <p>These come from your Moodle calendar link.</p>
               <ol className="moodle-steps">
                  <li><a href={`${site.url}/calendar/export.php`} target="_blank" rel="noopener noreferrer">Open your Moodle calendar export <ExternalLink size={14} /></a> and sign in if it asks</li>
                  <li>Choose <b>All events</b> and <b>Recent and next 60 days</b></li>
                  <li>Press <b>Get calendar URL</b>, then copy it</li>
               </ol>
               <label htmlFor="moodle-calendar">Calendar URL</label>
               <input
                  id="moodle-calendar" className="xxs full pd-12 pdx-2" placeholder="Paste it here" autoComplete="off" spellCheck={false}
                  value={link} onChange={(e) => setLink(e.target.value)}
               />
               <p className="moodle-small">Keep this link private. Anyone who has it can see your Moodle calendar.</p>
               <button type="submit" className="xxs pd-12 full" disabled={busy || !link.trim()}>
                  {busy && <CustomSpinner color="#fff" size={17} />} Connect
               </button>
            </form>
            </details>
         </>)}

         {site.password && (
            <form onSubmit={(e) => submit(e, () => connectMoodleWithPassword(username, password), onConnected)}>
               <label htmlFor="moodle-username">Moodle username</label>
               <input
                  id="moodle-username" className="xxs full pd-12 pdx-2" autoComplete="off" autoCapitalize="none" spellCheck={false}
                  value={username} onChange={(e) => setUsername(e.target.value)}
               />
               <label htmlFor="moodle-password">Moodle password</label>
               <input
                  id="moodle-password" type="password" className="xxs full pd-12 pdx-2" autoComplete="off"
                  value={password} onChange={(e) => setPassword(e.target.value)}
               />
               <p className="moodle-small">Your password goes to your school's Moodle. Grxnd doesn't save it.</p>
               <button type="submit" className="xxs pd-12 full" disabled={busy || !username.trim() || !password}>
                  {busy && <CustomSpinner color="#fff" size={17} />} Connect
               </button>
            </form>
         )}

         {site.browser && (
            <a
               className={`moodle-school-sign-in ${site.password ? "second" : ""}`}
               href={signInUrl} target="_blank" rel="noopener noreferrer" onClick={() => { setError(null); setOpened(true); }}
            >
               Sign in with your school <ExternalLink size={17} />
            </a>
         )}
         {site.browser && !opened && (
            <p className="moodle-small moodle-hint">If your browser asks to open links with Grxnd, choose Allow. It brings you straight back here.</p>
         )}

         {site.browser && opened && (
            <form className="moodle-paste" onSubmit={(e) => submit(e, () => connectMoodleWithLink(link), onConnected)}>
               <b>Did Moodle stop on a page with a link?</b>
               <p className="moodle-small">Once you've signed in, right-click the link about opening the app, choose to copy it, and paste it here. Keep it private, because it opens your Moodle account.</p>
               <input
                  className="xxs full pd-12 pdx-2" aria-label="Link from Moodle" placeholder="Paste the link" autoComplete="off" spellCheck={false}
                  value={link} onChange={(e) => setLink(e.target.value)}
               />
               <button type="submit" className="xxs pd-12 full" disabled={busy || !link.trim()}>
                  {busy && <CustomSpinner color="#fff" size={17} />} Connect
               </button>
            </form>
         )}
      </div>
   )
}
