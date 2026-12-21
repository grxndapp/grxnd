'use client'
import "./GrxndHunt.css";
import { Arrow, links } from "./Brand";

const instagram = "https://www.instagram.com/grxndapp/";

function PrizeTickets() {
  return (
    <svg className="GrxndLandingHuntTickets" viewBox="0 0 390 202" aria-hidden="true">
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

type HuntProps = {
  signupHref?: string;
  entryHref?: string;
  pointsRule?: string;
  winnerSelection?: string;
};

export default function GrxndHunt({
  signupHref = links.signup,
  entryHref,
  pointsRule,
  winnerSelection,
}: HuntProps) {
  return (
    <section className="GrxndLandingHunt" id="grxnd-landing-hunt" aria-labelledby="grxnd-hunt-heading">
      <div className="GrxndLandingHuntPrize">
        <span className="GrxndLandingHuntLabel">Grxnd Hunt Giveaway</span>
        <h2 id="grxnd-hunt-heading">Win <span>£100</span></h2>
        <p>Two winners. £100 each.</p>
        <PrizeTickets />
      </div>
      <div className="GrxndLandingHuntRules">
        <h3>How to qualify</h3>
        <ol>
          <li><span>Follow <a href={instagram} target="_blank" rel="noopener noreferrer">@grxndapp</a> on Instagram.</span></li>
          <li><span>Create your Grxnd account <strong>before 1 January 2027.</strong></span></li>
          <li><span>Subscribe to Grxnd. Your first month is <strong>99p</strong>, then £3.99 a month.</span></li>
          {pointsRule && <li><span>{pointsRule}</span></li>}
          <li><span>Submit the correct four-part code in <strong>three attempts or fewer.</strong></span></li>
        </ol>
        <p className="GrxndLandingHuntDeadline">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>
          </svg>
          <span>Submit your code before <strong>noon UK time on 1 January 2027.</strong></span>
        </p>
        {winnerSelection && <p className="GrxndLandingHuntSelection">{winnerSelection}</p>}
        <a className="GrxndLandingCallToAction GrxndLandingHuntAction" href={entryHref || signupHref}>
          {entryHref ? "Enter the hunt" : "Sign up for Grxnd"} <Arrow />
        </a>
      </div>
    </section>
  );
}