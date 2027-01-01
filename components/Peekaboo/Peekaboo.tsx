'use client'
import "./Peekaboo.css"
import "../Character/Character.css"
import { useId, useState } from "react"
import { characterColour } from "@/lib/character"
import { Book, BookColours, useMyColour } from "../Character/Character"

// Where along the card's top edge the book comes up, in %. There are 5, so with 3 cards the same pair rarely repeats.
const spots = [24, 74, 50, 34, 66];
const SCALE = 0.82;

type PeekabooProps = {
   cards?: number;
   height?: number;
   gap?: number;
   /** Room above the first card for the book to come up into. */
   top?: number;
}

/** What a page shows while it loads: soft blue cards, with the book popping up from behind a different one each time. */
export default function Peekaboo ({ cards = 3, height = 150, gap = 20, top = 62 }: PeekabooProps) {
   const { colour, ready } = useMyColour();
   const [turn, setTurn] = useState(0);
   const card = turn % cards;

   return (
      <div className="peekaboo" style={{ paddingTop: top, gap }} role="status" aria-label="Loading">
         {Array.from({ length: cards }, (_, i) => (
            <div key={i} className={height < 100 ? "peekaboo-card small" : "peekaboo-card"} style={{ height }}><span /><span /></div>
         ))}
         {ready && (
            <PeekingBook
               key={turn} colour={colour} onDone={() => setTurn(turn + 1)}
               left={`${spots[turn % spots.length]}%`} top={top + card * (height + gap)}
            />
         )}
      </div>
   )
}

type PeekingBookProps = {
   colour?: string | null;
   left: string;
   /** The top edge of the card it hides behind. */
   top: number;
   onDone: () => void;
}

function PeekingBook ({ colour, left, top, onDone }: PeekingBookProps) {
   const c = characterColour(colour);
   const id = useId().replace(/[^\w-]/g, "");
   const url = (name: string) => `url(#${id}${name})`;

   return (
      // The bottom of the drawing is the card's edge. The book is cut off there, and its hands hold on over it.
      <svg
         className="peekaboo-book" style={{ left, top }} width={130 * SCALE} height={96 * SCALE} viewBox="16 40 130 96"
         fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
         onAnimationEnd={e => e.animationName === "peek-rise" && onDone()}
      >
         <defs>
            <BookColours c={c} id={id} />
            <clipPath id={`${id}edge`}><path d="M-40-40H200V136H-40Z" /></clipPath>
         </defs>
         <g clipPath={url("edge")}><g className="peek-rise"><Book c={c} url={url} /></g></g>
         {[48, 114].map(x => (
            <g key={x} className="peek-hand">
               <ellipse cx={x} cy="137" rx="10.5" ry="9.5" fill={url("ball")} />
               <path d={`M${x - 5} 132Q${x - 2} 129 ${x + 2} 130`} stroke="#fff" strokeOpacity=".7" strokeWidth="2" />
            </g>
         ))}
      </svg>
   )
}
