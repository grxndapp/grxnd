// The offer new Grxnd Pro subscribers get. Works on the server and in the browser.

/** The first day (UK time) of the 7 day free trial. Until then, the first month is £0.99. */
export const TRIAL_STARTS = "2027-01-02";
export const TRIAL_DAYS = 7;
export const PRO_PRICE = "£3.99";

/** True once the free trial has replaced the 99p first month. It switches by itself, so nothing needs pushing on the day. */
export function trialIsOn (now = new Date()) {
   // To see the trial early on your own computer, put NEXT_PUBLIC_PREVIEW_TRIAL=1 in .env. The live site ignores it.
   if (process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_PREVIEW_TRIAL === "1") return true;
   // The UK is on GMT in January, so this is midnight in the UK.
   return now.getTime() >= Date.parse(`${TRIAL_STARTS}T00:00:00Z`);
}

export type ProOffer = "trial" | "99p" | "none";

/** Each person gets one offer. Anyone who has subscribed before pays the full price from the start. */
export function getProOffer (subscribedBefore: boolean): ProOffer {
   if (subscribedBefore) return "none";
   return trialIsOn() ? "trial" : "99p";
}

/** e.g. "9 January 2027", in UK time. */
export function formatDay (date: Date) {
   return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });
}

/** When someone who starts the trial now pays for the first time. */
export function firstPaymentDay () {
   return formatDay(new Date(Date.now() + TRIAL_DAYS * 24 * 60 * 60 * 1000));
}
