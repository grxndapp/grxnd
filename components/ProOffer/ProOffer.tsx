import { firstPaymentDay, PRO_PRICE, TRIAL_DAYS, type ProOffer } from "@/lib/proOffer";

/**
 * What a free trial costs and how to stop it, for right above the button that starts it.
 * UK subscription rules want all of this readable there, without tapping anything.
 */
export function TrialTerms () {
   const day = firstPaymentDay();
   return (
      <div className="text-t full grey-5 line-height-13">
         Nothing to pay today. You&apos;ll be charged {PRO_PRICE} on {day}, then {PRO_PRICE} every month until you cancel.
         Cancel online in Settings before {day} and you pay nothing. We&apos;ll email you 3 days before.
         You can also get a refund within 14 days of the first payment, less the days you&apos;ve used.
      </div>
   );
}

/** The small line inside a subscribe button. */
export function offerLine (offer: ProOffer) {
   if (offer === "trial") return `Then ${PRO_PRICE}/month`;
   if (offer === "99p") return `£0.99 first month, then ${PRO_PRICE}/month`;
   return `Just ${PRO_PRICE}/month`;
}

export const offerButton = (offer: ProOffer) => offer === "trial" ? `Start ${TRIAL_DAYS} Day Free Trial` : null;
