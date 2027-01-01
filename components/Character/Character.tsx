"use client"
import "./Character.css"
import { useEffect, useId, useState } from "react"
import { characterColour, nextWaveIn, type CharacterColour, type CharacterColourId } from "@/lib/character"
import { useUser } from "@/hooks/useUser"

const SAVED = "grxnd.character";

/** The colour the signed-in person picked. */
export function useMyColour () {
   const { user, authentication } = useUser();
   // The colour from last time, so it doesn't turn blue for a moment on every visit.
   const [saved, setSaved] = useState<string | null>(null);
   const [ready, setReady] = useState(false);
   const chosen = user?.characterColour;

   useEffect(() => {
      if (user) {
         try { localStorage.setItem(SAVED, chosen ?? ""); } catch {}
         return;
      }
      try { setSaved(localStorage.getItem(SAVED)); } catch {}
      setReady(true);
   }, [user, chosen]);

   return {
      colour: user ? chosen : saved,
      /** Their saved colour has been looked up, though the account may still be loading. */
      ready: ready || !!user,
      /** This is definitely their colour. */
      known: !!user || (ready && (!!saved || authentication === "no-user" || authentication === "error")),
   };
}

/** The signed-in person's character, in the colour they picked. It waves every 4 to 6 seconds. */
export function ProfileCharacter ({ size = 50 }: { size?: number }) {
   const { colour, known } = useMyColour();
   return (
      <div className={known ? "character-spot ready" : "character-spot"} style={{ width: size, height: size }}>
         {known && <Character colour={colour} size={size} />}
      </div>
   );
}

type CharacterProps = {
   /** One of the ids in lib/character.ts. Anything else is blue. */
   colour?: CharacterColourId | string | null;
   size?: number;
   /** Change this to make it hop and wave straight away. */
   hello?: number;
}

/** The welcome screen's book in a round badge, with its hands reaching over the edge. */
export function Character ({ colour, size = 50, hello = 0 }: CharacterProps) {
   const c = characterColour(colour);
   const id = useId().replace(/[^\w-]/g, "");
   const url = (name: string) => `url(#${id}${name})`;
   const [wave, setWave] = useState(0);
   const [waving, setWaving] = useState(false);

   useEffect(() => {
      let timer: ReturnType<typeof setTimeout>;
      const start = () => {
         if (!document.hidden) { setWave(n => n + 1); setWaving(true); }
         timer = setTimeout(start, nextWaveIn());
      };
      timer = setTimeout(start, hello ? 0 : 700);
      return () => clearTimeout(timer);
   }, [hello]);

   return (
      <svg
         className={`character ${waving ? "waving" : ""}`} width={size} height={size} viewBox="24 48 116 116"
         fill="none" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="Your character"
      >
         <defs>
            <linearGradient id={`${id}badge`} x2="0" y2="1"><stop stopColor="#fff" /><stop offset="1" stopColor={c.pale} /></linearGradient>
            <linearGradient id={`${id}arm`} gradientUnits="userSpaceOnUse" x1="138" y1="72" x2="138" y2="116"><stop stopColor={c.light} /><stop offset=".4" stopColor={c.mid} /><stop offset="1" stopColor={c.deep} /></linearGradient>
            <BookColours c={c} id={id} />
            {/* Open at the top, so it can hop out of the badge. Round at the bottom. */}
            <clipPath id={`${id}clip`}><path d="M27-60H137V106A55 55 0 0 1 27 106Z" /></clipPath>
         </defs>
         <circle cx="82" cy="106" r="55" fill={url("badge")} stroke="#fff" strokeWidth="4" className="character-badge" />
         {/* A new key starts the wave again from the beginning. */}
         <g key={wave}>
            <g className="ch-body">
               <g className="ch-left">
                  <path d="M44 122Q29 124 27 108" stroke={url("arm")} strokeWidth="12" />
                  <circle cx="27" cy="106" r="9" fill={url("ball")} />
               </g>
               <g className="ch-arm">
                  <path d="M108 118Q127 118 132 102" stroke={url("arm")} strokeWidth="13" />
                  <g className="ch-hand">
                     <path d="M132 102Q138 92 138 78" stroke={url("arm")} strokeWidth="13" />
                     <circle cx="138" cy="75" r="10.5" fill={url("ball")} />
                     <path d="M133 71Q136 67 141 69" stroke="#fff" strokeOpacity=".7" strokeWidth="2" />
                  </g>
               </g>
            </g>
            <g clipPath={url("clip")}><g className="ch-body">
               <Book c={c} url={url} />
            </g></g>
         </g>
      </svg>
   );
}

/** The fills the book and its hands use. Goes inside <defs>. */
export function BookColours ({ c, id }: { c: CharacterColour; id: string }) {
   return (
      <>
         <radialGradient id={`${id}cover`} cx=".28" cy=".14" r="1.06"><stop stopColor="#fff" /><stop offset=".5" stopColor={c.pale} /><stop offset="1" stopColor={c.soft} /></radialGradient>
         <linearGradient id={`${id}spine`} x2="1" y2=".18"><stop stopColor={c.mid} /><stop offset=".3" stopColor={c.light} /><stop offset="1" stopColor={c.strong} /></linearGradient>
         <linearGradient id={`${id}back`} x2="0" y2="1"><stop stopColor={c.mid} /><stop offset="1" stopColor={c.deep} /></linearGradient>
         <radialGradient id={`${id}ball`} cx=".33" cy=".24" r=".79"><stop stopColor={c.light} /><stop offset=".5" stopColor={c.mid} /><stop offset="1" stopColor={c.strong} /></radialGradient>
         <radialGradient id={`${id}blush`}><stop stopColor={c.mid} stopOpacity=".75" /><stop offset="1" stopColor={c.mid} stopOpacity="0" /></radialGradient>
      </>
   );
}

/** The book and its face: resting, or smiling when .ch-happy shows. */
export function Book ({ c, url }: { c: CharacterColour; url: (name: string) => string }) {
   return (
      <>
         <rect x="41" y="70" width="80" height="112" rx="17" fill={url("back")} />
         <rect x="47" y="62" width="71" height="112" rx="14" fill={url("cover")} stroke={c.soft} strokeWidth="1.4" />
         <path d="M55 62H60V174H55Q36 170 36 150V80Q36 64 55 62Z" fill={url("spine")} />
         <path d="M39 90Q47 84 57 85M39 135Q47 129 57 130" stroke={c.pale} strokeOpacity=".85" strokeWidth="8" />
         <path d="M69 70H101Q109 70 109 77" stroke="#fff" strokeOpacity=".9" strokeWidth="3.4" />
         <ellipse cx="68" cy="119" rx="10" ry="7" fill={url("blush")} />
         <ellipse cx="107" cy="116" rx="10" ry="7" fill={url("blush")} />
         <g className="ch-open" fill={c.ink}>
            <g className="ch-blink">
               <ellipse cx="75" cy="104" rx="5" ry="6.6" /><ellipse cx="100" cy="102" rx="5" ry="6.6" />
               <g fill="#fff"><circle cx="76.8" cy="101.4" r="1.9" /><circle cx="101.8" cy="99.4" r="1.9" /></g>
            </g>
            <path d="M79 119Q88 127 98 117.5" stroke={c.ink} strokeWidth="4.6" />
         </g>
         <g className="ch-happy">
            <path d="M67 107Q74 94 82 104M93 103Q100 91 108 101" stroke={c.ink} strokeWidth="5.4" />
            <path d="M76 114Q87 118 101 111Q102 134 90 135Q78 133 76 114Z" fill={c.ink} />
            <path d="M82 129Q88 121 97.5 126Q95 132.5 90 133Q85.5 132.5 82 129Z" fill="#FF7C90" />
         </g>
      </>
   );
}
