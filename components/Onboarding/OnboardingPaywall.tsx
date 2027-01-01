'use client'
import "@/styles/paywall.css"
import { ArrowRight, Bell, CalendarDays, Clock, CreditCard, LockOpen, Sparkles, type LucideIcon } from "lucide-react"
import { useSession } from "next-auth/react"
import { getStudyPersonality, type Answers } from "@/app/onboarding/studyPersonalityConfig"
import { motion } from "framer-motion"
import { pluralSuffixer, titleCase } from "@/lib/str"
import { moduleOf } from "@/lib/studentType"
import SubscribeButton from "../SubscribeButton/SubscribeButton"
import React, { cloneElement } from "react"
import { useUser } from "@/hooks/useUser"
import { firstPaymentDay, formatDay, getProOffer, PRO_PRICE, TRIAL_DAYS } from "@/lib/proOffer"
import { offerButton } from "../ProOffer/ProOffer"

type OnboardingPaywallProps = {
   answers: Answers;
   animations: Record<string, React.ReactNode>;
   /** In onboarding it sits on the white sheet, where the book is already on screen. */
   onSheet?: boolean;
}

/** Cards rise into place one after another, like the rest of the app. */
const rise = (i: number) => ({
   initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 },
   transition: { duration: 0.42, delay: i * 0.06, ease: [0.33, 1, 0.68, 1] as const },
});

// The app's version is src/components/Paywall.tsx. Keep them the same.
export default function OnboardingPaywall ({ answers, animations, onSheet }: OnboardingPaywallProps) {
   const { data: session } = useSession();
   const { user, userPersonality } = useUser();
   const offer = getProOffer(user?.subscribedBefore ?? false);

   const days = answers['studyDays']?.length ?? 0;
   const module = moduleOf(answers["studentType"] ? answers : userPersonality);
   const perks: [LucideIcon, string][] = [
      [CalendarDays, days ? `${days} study ${pluralSuffixer('session', days)} every week` : "Study sessions that fit your week"],
      [Clock, answers['sessionMinutes'] ? `${answers['sessionMinutes']} minutes at a time` : "Short, focused revision"],
      [Sparkles, module ? `Notes, quizzes and flashcards from your ${module} PDFs` : "AI quizzes, notes and flashcards"],
   ];

   // Only school students get a study plan made for them.
   const studentType = answers['studentType'] ?? userPersonality?.studentType;
   const hasPlan = !studentType || studentType === "school";
   const name = user?.name ?? session?.user?.name ?? "";
   const personality = getStudyPersonality(answers, name || "there");
   const heading = hasPlan ? "Your plan is ready" : module ? `Grxnd is set up for ${module}` : "Grxnd is ready for you";

   const payDay = firstPaymentDay();
   // Stripe tells us 3 days before the trial ends, and that's when our reminder email goes.
   const reminderDay = formatDay(new Date(Date.now() + (TRIAL_DAYS - 3) * 24 * 60 * 60 * 1000));

   return (
      <div className={`pw ${onSheet ? "on-sheet" : ""}`}>
         <motion.div {...rise(0)} className="pw-top">
            {!onSheet && (
               <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 180, damping: 12 }}>
                  {cloneElement(animations[personality.animation] as any, { size: 100 })}
               </motion.div>
            )}
            <h1 className="accent-color-gradient-dark-text">{name ? `${heading}, ${titleCase(name)}` : heading}</h1>
         </motion.div>

         <motion.div {...rise(1)} className="pw-card pw-perks">
            {perks.map(([Icon, line]) => (
               <div key={line}><span className="pw-icon"><Icon size={19} /></span>{line}</div>
            ))}
         </motion.div>

         <motion.div {...rise(2)} className="pw-card">
            {/* UK subscription rules want the price, the payment day and how to stop it readable here, without tapping anything. */}
            {offer !== "none" && <div className="pw-pill">{offer === "trial" ? `First ${TRIAL_DAYS} days free` : "£0.99 for your first month"}</div>}
            <div className="pw-price"><b>{PRO_PRICE}</b> {offer === "none" ? "a month" : "a month after that"}</div>
            {offer === "trial" ? (
               <div className="pw-steps">
                  <Step icon={LockOpen} title="Today" note="Pro unlocks. Nothing to pay." filled />
                  <Step icon={Bell} title={withoutYear(reminderDay)} note="We email you a reminder." />
                  <Step icon={CreditCard} title={withoutYear(payDay)} note={`${PRO_PRICE} a month starts, until you cancel.`} />
               </div>
            ) : <div className="pw-note">Renews monthly. Cancel anytime.</div>}
         </motion.div>

         <motion.div {...rise(3)} className="pw-end">
            <SubscribeButton className={onSheet ? "ob-subscribe" : "pw-button"}>
               <span className="pw-label">{offerButton(offer) ?? (hasPlan ? "Unlock My Plan" : "Unlock Grxnd Pro")} <ArrowRight size={17} strokeWidth={3} /></span>
            </SubscribeButton>
            {offer === "trial" && (
               <p>Cancel online in Settings before {payDay} and you pay nothing. You can also get a refund within 14 days of the first payment, less the days you&apos;ve used.</p>
            )}
         </motion.div>
      </div>
   )
}

const withoutYear = (day: string) => day.replace(/ \d{4}$/, "");

/** One moment of the free trial, joined to the next by a line. */
function Step ({ icon: Icon, title, note, filled }: { icon: LucideIcon; title: string; note: string; filled?: boolean }) {
   return (
      <div className="pw-step">
         <span className={`pw-icon ${filled ? "filled" : ""}`}><Icon size={19} /></span>
         <div><b>{title}</b><div className="pw-note">{note}</div></div>
      </div>
   )
}
