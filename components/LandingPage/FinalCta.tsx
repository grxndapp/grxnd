import { AppStoreLink } from "./Brand";
import type { Offer } from "./offer";
import StartButton from "./StartButton";
import { WelcomeLoader } from "../Onboarding/GrxndOnboardingLoaders";

export default function FinalCta ({ offer }: { offer: Offer }) {
   return <section className="lp-section lp-final">
      <div className="lp-wrap lp-final-panel">
         <WelcomeLoader size={170} className="lp-final-art" />
         <h2 className="lp-title">Your exam date isn’t moving. Start today.</h2>
         <div className="lp-actions"><StartButton label={offer.cta} /><AppStoreLink /></div>
         <p className="lp-offer-line">{offer.line}</p>
      </div>
   </section>
}
