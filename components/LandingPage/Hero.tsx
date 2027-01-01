import { AppStoreLink, Tick } from "./Brand";
import type { EarlyPrice } from "@/lib/earlyPrice";
import type { Offer } from "./offer";
import Highlands from "./Highlands";
import PhoneDemo from "./PhoneDemo";
import StartButton from "./StartButton";

const points = [
   "A study plan built around your exam date",
   "Quizzes and flashcards on your exact topic",
   "Step by step help when you get stuck",
];

export default function Hero ({ offer, early }: { offer: Offer, early: EarlyPrice | null }) {
   return <section className="lp-hero">
      <div className="lp-hero-scene"><Highlands /></div>
      <div className="lp-wrap lp-hero-grid">
         <div className="lp-hero-copy">
            <p className="lp-badge">
               <svg width="21" height="14" viewBox="0 0 21 14" aria-hidden="true"><rect width="21" height="14" rx="2" fill="#2878de" /><path stroke="white" strokeWidth="2.5" d="M1 1l19 12M20 1L1 13" /></svg>
               Built for students in Scotland
            </p>
            <h1>Know what to study. <em>Feel exam ready.</em></h1>
            <p className="lp-hero-lead">Grxnd turns your course into a daily study plan, so you always know what to work on next.</p>
            <ul className="lp-points">
               {points.map(point => <li key={point}><Tick /> {point}</li>)}
            </ul>
            <div className="lp-actions"><StartButton label={offer.cta} /><AppStoreLink /></div>
            <p className="lp-offer-line">{offer.line}</p>
            {early && <a className="lp-rise-link" href="#price-rise">Goes up to £{early.later.toFixed(2)} after {early.places} members</a>}
         </div>
         <PhoneDemo />
      </div>
   </section>
}
