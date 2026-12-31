import sendMail from "@/lib/sendMail";
import ProNoticeEmail from "@/emails/ProNoticeEmail";
import { formatDay, PRO_PRICE, TRIAL_DAYS } from "@/lib/proOffer";

// The emails UK subscription rules ask for around a free trial (from 1 January 2027): what they signed up to,
// a reminder before the first payment, and a separate notice of the 14 days they have to change their mind after it.
// Server only. sendMail catches its own problems, so a failed email never fails a payment webhook.

type Person = { name: string | null; email: string | null };

const DAY = 24 * 60 * 60 * 1000;
const billing = { label: "Manage or cancel", href: "https://billing.stripe.com/p/login/aFa7sL5wx17hfb34lSaR200" };

async function send (to: string | null, subject: string, content: React.ReactNode) {
   if (to) await sendMail(to, subject, content);
}

export async function sendTrialStartedEmail ({ name, email }: Person, trialEnds: Date) {
   const day = formatDay(trialEnds);
   await send(email, "Your Grxnd Pro free trial has started", <ProNoticeEmail
      username={name}
      preview={`Free until ${day}, then ${PRO_PRICE} a month`}
      lines={[
         <>Your {TRIAL_DAYS} day free trial of Grxnd Pro has started, and you haven&apos;t paid anything.</>,
         <>On <strong>{day}</strong> we&apos;ll charge you <strong>{PRO_PRICE}</strong>, then {PRO_PRICE} every month until you cancel. We&apos;ll remind you 3 days before the first payment.</>,
         <>You can cancel online at any time with the button below, or in Settings on the website. Cancel before {day} and you pay nothing.</>,
         <>You can also change your mind up to 14 days after the first payment. We&apos;ll email you about that on the day.</>,
      ]}
      button={billing}
   />);
}

export async function sendTrialEndingEmail ({ name, email }: Person, trialEnds: Date) {
   const day = formatDay(trialEnds);
   const time = trialEnds.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" });
   await send(email, `Your free trial ends on ${day}`, <ProNoticeEmail
      username={name}
      preview={`You'll be charged ${PRO_PRICE} unless you cancel`}
      lines={[
         <>Your Grxnd Pro free trial ends on <strong>{day}</strong> at {time}.</>,
         <>It renews automatically, so <strong>you&apos;ll be charged {PRO_PRICE} on {day} unless you cancel before then</strong>. After that it&apos;s {PRO_PRICE} every month until you cancel.</>,
         <>Want to keep Pro? You don&apos;t need to do anything. If you don&apos;t, cancel online with the button below.</>,
      ]}
      button={billing}
   />);
}

/** Sent on the day of the first payment. The rules say this one can't be part of a receipt or a reminder. */
export async function sendFirstPaymentEmail ({ name, email }: Person, boughtIn: "website" | "app") {
   const lastDay = formatDay(new Date(Date.now() + 13 * DAY));
   await send(email, "Your right to cancel Grxnd Pro", <ProNoticeEmail
      username={name}
      preview={`You have until ${lastDay} to change your mind`}
      lines={[
         <>Your free trial has ended and your Grxnd Pro subscription has continued as a paid one.</>,
         <>You have the right to cancel it within 14 days, for any reason and without a penalty. The 14 days start today, {formatDay(new Date())}, and end on <strong>{lastDay}</strong>.</>,
         boughtIn === "website"
            ? <>To do this, cancel with the button below, then reply to this email so we can send your refund. Replying to say you want to cancel is enough on its own too.</>
            : <>You subscribed through the App Store, so Apple handles this. On your iPhone, open Settings, tap your name, then Media &amp; Purchases, View Account and Purchase History, and ask for a refund for Grxnd Pro.</>,
         <>If you cancel in this time, you get your payment back within 14 days, less the cost of the days you&apos;ve already had. Pro stops when the refund is made.</>,
      ]}
      button={boughtIn === "website" ? billing : undefined}
   />);
}
