'use client'
import { FormEvent, useEffect, useRef, useState } from "react"
import { ArrowLeft, BookMarked, ExternalLink, Lock } from "lucide-react"
import { lms, messageOf } from "@/lib/lms/client"
import { moodleBookmark } from "@/lib/lms/moodlePage"
import { UNI_LINK_SCHEME } from "@/lib/lms/webSignIn"
import type { LmsRequests, LmsAction, LmsSignIn } from "@/lib/lms/types"
import { CustomSpinner } from "@/components/Spinner/Spinner"
import { bookmarkKey } from "./useMoodleTab"
import { APP_STORE_LINK, OPEN_APP_LINK } from "./app/links"

type SignInProps = { signIn: LmsSignIn; onConnected: () => Promise<void>; onBack: () => void };

export default function SignIn ({ signIn, onConnected, onBack }: SignInProps) {
   return (<>
      <button className="xxs pd-12 pdx-2 radius-20 outline-black tiny-shadow connect-back" onClick={onBack}><ArrowLeft size={17} /> Back</button>
      <div className="text-xl bold-700 full accent-color-gradient-dark-text">{signIn.siteName}</div>
      {signIn.page ? <PageSignIn signIn={signIn} /> : <AppSignIn signIn={signIn} onConnected={onConnected} />}
   </>)
}

/** Unis that let apps connect. */
function AppSignIn ({ signIn, onConnected }: Omit<SignInProps, "onBack">) {
   const [username, setUsername] = useState("");
   const [password, setPassword] = useState("");
   const [link, setLink] = useState("");
   const [opened, setOpened] = useState(false);
   const [busy, setBusy] = useState(false);
   const [error, setError] = useState<string | null>(null);

   // Asks the browser to bring the uni's sign-in link back to Grxnd. It has to happen before the uni's
   // page opens on top. Safari can't do it, so there's a paste box too.
   useEffect(() => {
      if (!signIn.browser) return;
      try {
         navigator.registerProtocolHandler?.(UNI_LINK_SCHEME, `${window.location.origin}/connect/return#link=%s`);
      } catch { /* the paste box still works */ }
   }, [signIn.browser]);

   async function submit<A extends LmsAction> (e: FormEvent, action: A, input: LmsRequests[A]["input"]) {
      e.preventDefault();
      setBusy(true);
      setError(null);
      try {
         await lms(action, input);
         await onConnected();
      } catch (problem) {
         setError(messageOf(problem));
         setBusy(false);
      }
   }

   return (<>
      <div className="text-xxs grey-5 full">Sign in once. Your courses show up here and in the Grxnd app.</div>
      {error && <div className="connect-error" role="alert">{error}</div>}

      {signIn.password && (
         <form className="connect-card" onSubmit={e => submit(e, "password", { connectionId: signIn.connectionId, username, password })}>
            <label htmlFor="uni-username">Uni username</label>
            <input
               id="uni-username" className="xxs full pd-14 pdx-2 radius-20" autoComplete="off" autoCapitalize="none" spellCheck={false}
               value={username} onChange={e => setUsername(e.target.value)}
            />
            <label htmlFor="uni-password">Uni password</label>
            <input
               id="uni-password" type="password" className="xxs full pd-14 pdx-2 radius-20" autoComplete="off"
               value={password} onChange={e => setPassword(e.target.value)}
            />
            <button type="submit" className="xs pd-15 full radius-20 accent-hover" disabled={busy || !username.trim() || !password}>
               {busy && <CustomSpinner color="#fff" size={17} />} {busy ? "Getting your courses" : "Sign in"}
            </button>
            <p className="connect-small"><Lock size={14} /> Your password goes to your uni. Grxnd never saves it.</p>
         </form>
      )}

      {signIn.browser && (
         <div className="connect-card">
            <a
               className={`connect-link ${signIn.password ? "second" : ""}`} href={signIn.signInUrl} target="_blank" rel="noopener noreferrer"
               onClick={() => { setError(null); setOpened(true); }}
            >
               Sign in on your uni's page <ExternalLink size={17} />
            </a>
            <p>If your browser asks to open links with Grxnd, choose <b>Allow</b>. It brings you straight back here.</p>
            {opened && (
               <form onSubmit={e => submit(e, "link", { link, connectionId: signIn.connectionId })}>
                  <label htmlFor="uni-link">Did it stop on a page with a link?</label>
                  <p>Right-click the link about opening the app, copy it and paste it here. Don't share it, because it opens your uni account.</p>
                  <input
                     id="uni-link" className="xxs full pd-14 pdx-2 radius-20" placeholder="Paste the link" autoComplete="off" spellCheck={false}
                     value={link} onChange={e => setLink(e.target.value)}
                  />
                  <button type="submit" className="xs pd-15 full radius-20 accent-hover" disabled={busy || !link.trim()}>
                     {busy && <CustomSpinner color="#fff" size={17} />} Connect
                  </button>
               </form>
            )}
         </div>
      )}
   </>)
}

/** Unis that don't let apps connect. The student signs in inside the Grxnd app, or uses a bookmark on this computer. */
function PageSignIn ({ signIn }: { signIn: LmsSignIn }) {
   const [device, setDevice] = useState<"computer" | "iphone" | "other-phone">("computer");
   useEffect(() => {
      if (/iPhone|iPad|iPod/.test(navigator.userAgent)) setDevice("iphone");
      else if (/Android/.test(navigator.userAgent)) setDevice("other-phone");
   }, []);

   if (device === "iphone") return (<>
      <div className="text-xxs grey-5 full">Sign in once in the Grxnd app. Your courses show up there and here.</div>
      <div className="connect-card">
         <a className="connect-link" href={OPEN_APP_LINK}>Open the Grxnd app</a>
         <a className="connect-link second" href={APP_STORE_LINK}>Get the app</a>
      </div>
   </>);

   if (device === "other-phone") return (
      <div className="connect-card">
         <p>Your uni needs you to sign in on a computer. Open <b>grxnd.app/connect</b> there. You can still upload your lectures from this phone.</p>
      </div>
   );

   return (<>
      <div className="text-xxs grey-5 full">Sign in once on your iPhone. Your courses show up there and here.</div>
      <div className="connect-card connect-phone">
         {/* eslint-disable-next-line @next/next/no-img-element */}
         <img src="/connect-app-qr.svg" alt="Code that opens Connect your uni in the Grxnd app" width={190} height={190} />
         <ol className="connect-steps">
            <li>Point your iPhone's camera at the code</li>
            <li>Sign in to your uni in the Grxnd app</li>
            <li>Come back here, this page updates by itself</li>
         </ol>
         <div className="connect-small" role="status"><CustomSpinner size={15} color="#464646" /> Waiting for you to sign in</div>
      </div>
      <details className="connect-card connect-more">
         <summary>No iPhone? Use this computer</summary>
         <BookmarkSteps siteUrl={signIn.siteUrl} />
      </details>
   </>)
}

function BookmarkSteps ({ siteUrl }: { siteUrl: string }) {
   const bookmark = useRef<HTMLAnchorElement>(null);
   const [clicked, setClicked] = useState(false);

   // React won't put a javascript: address on a link itself.
   useEffect(() => bookmark.current?.setAttribute("href", moodleBookmark(window.location.origin, bookmarkKey())), []);

   return (
      <ol className="connect-steps">
         <li>
            Press <b>Ctrl + Shift + B</b> to show your bookmarks bar (<b>⌘ + Shift + B</b> on a Mac), then drag this button onto it
            <a ref={bookmark} className="connect-link connect-bookmark" draggable onClick={e => { e.preventDefault(); setClicked(true); }}>
               <BookMarked size={17} /> Send to Grxnd
            </a>
            {clicked && <span role="status">Drag it up to your bookmarks bar instead of clicking it here.</span>}
         </li>
         <li><a className="connect-inline-link" href={`${siteUrl}/my/`} target="_blank" rel="noopener noreferrer">Open your Moodle</a> and sign in</li>
         <li>On Moodle, press <b>Send to Grxnd</b> in your bookmarks bar</li>
      </ol>
   )
}
