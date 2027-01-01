import { Tick } from "./Brand";
import type { EarlyPrice } from "@/lib/earlyPrice";
import type { Offer } from "./offer";
import PriceRise from "./PriceRise";
import StartButton from "./StartButton";

const included = [
   "A study plan for each subject",
   "Notes, quizzes and flashcards made for you",
   "Unlimited help from Grxnd Tutor",
   "Your Exam Ready Score",
   "The website and the iPhone app",
];

export default function Pricing ({ offer, early }: { offer: Offer, early: EarlyPrice | null }) {
   return <section className="lp-section" id="pricing">
      <div className="lp-wrap lp-pricing">
         <div>
            <h2 className="lp-title">{offer.heading} <span>{offer.headingAfter}</span></h2>
            <p className="lp-lead">One plan with everything in it.</p>
         </div>
         <div className="lp-price-card">
            <p className="lp-price"><strong>{offer.price}</strong> {offer.priceNote}</p>
            <p className="lp-price-then">{offer.then}</p>
            <ul>{included.map(item => <li key={item}><Tick /> {item}</li>)}</ul>
            <StartButton label={offer.cta} />
            <a className="lp-price-link" href="/pricing">See what you can do for free</a>
         </div>
      </div>
      {early && <div className="lp-wrap"><PriceRise early={early} /></div>}
   </section>
}
