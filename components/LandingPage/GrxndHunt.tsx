'use client'
import { useEffect, useState } from "react";
import { Arrow, links } from "./Brand";
import type { Offer } from "./offer";

const instagram = "https://www.instagram.com/grxndapp/";
const huntEnds = Date.parse("2027-01-01T12:00:00Z");

function PrizeTickets() {
  return (
    <svg className="lp-hunt-tickets" viewBox="0 0 390 202" aria-hidden="true">
      <defs>
        <linearGradient id="grxnd-hunt-blue" x2="1" y2="1">
          <stop stopColor="#5965ff" /><stop offset="1" stopColor="#1121ff" />
        </linearGradient>
        <path id="grxnd-hunt-ticket" d="M16 0H234Q250 0 250 16V47a13 13 0 0 0 0 26V104Q250 120 234 120H16Q0 120 0 104V73a13 13 0 0 0 0-26V16Q0 0 16 0Z"/>
        <path id="grxnd-hunt-star" d="M0-17Q2-2 15 0Q2 2 0 17Q-2 2-15 0Q-2-2 0-17Z"/>
      </defs>
      <g transform="translate(108 7) rotate(11)">
        <use href="#grxnd-hunt-ticket" fill="#ffca45"/>
        <path d="M180 0V120" stroke="#fff5bd" strokeWidth="3" strokeDasharray="5 5"/>
      </g>
      <g transform="translate(42 62) rotate(-7)">
        <use href="#grxnd-hunt-ticket" fill="url(#grxnd-hunt-blue)"/>
        <path d="M180 0V120" stroke="#a1abff" strokeWidth="2" strokeDasharray="5 5"/>
        <text x="25" y="35" fontSize="13" fontWeight="700" letterSpacing="2.5" fill="#fff">GRXND HUNT</text>
        <text x="22" y="94" fill="#fff" fontSize="61" fontWeight="800" letterSpacing="-3">£100</text>
        <path d="M214 34l7 15 17 2-12 12 3 17-15-8-15 8 3-17-12-12 17-2Z" fill="#ffdc61"/>
      </g>
      <use href="#grxnd-hunt-star" transform="translate(52 26)" fill="#ffbd24"/>
      <use href="#grxnd-hunt-star" transform="translate(19 49) scale(.55)" fill="#6675ff"/>
      <use href="#grxnd-hunt-star" transform="translate(359 150) scale(.85)" fill="#5261ff"/>
    </svg>
  );
}

/** Takes itself off the page when the hunt closes. */
export default function GrxndHunt ({ offer }: { offer: Offer }) {
   const [open, setOpen] = useState(false);
   useEffect(() => setOpen(Date.now() < huntEnds), []);
   if (!open) return null;

   return <section className="lp-section" id="hunt" aria-labelledby="hunt-heading">
      <div className="lp-wrap">
         <div className="lp-hunt">
            <div className="lp-hunt-prize">
               <h2 id="hunt-heading">Win £100 in the Grxnd Hunt</h2>
               <p>Two winners. £100 each.</p>
               <PrizeTickets />
            </div>
            <div>
               <h3>How to qualify</h3>
               <ol>
                  <li>Follow <a href={instagram} target="_blank" rel="noopener noreferrer">@grxndapp</a> on Instagram.</li>
                  <li>Create your Grxnd account <strong>before 1 January 2027.</strong></li>
                  <li>Subscribe to Grxnd. {offer.line}</li>
                  <li>Submit the correct four-part code in <strong>three attempts or fewer.</strong></li>
               </ol>
               <p>Submit your code before <strong>noon UK time on 1 January 2027.</strong></p>
               <a className="lp-button" href={links.signup}>Sign up for Grxnd <Arrow /></a>
            </div>
         </div>
      </div>
   </section>
}
