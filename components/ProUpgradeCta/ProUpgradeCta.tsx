'use client'
import { Crown } from "lucide-react";
import { FaCheckCircle } from "react-icons/fa";
import { CustomIcon } from "../Icons/Icon";
import SubscribeButton from "../SubscribeButton/SubscribeButton";
import { useUser } from "@/hooks/useUser";
import { getProOffer, PRO_PRICE, TRIAL_DAYS } from "@/lib/proOffer";
import { offerButton, offerLine, TrialTerms } from "../ProOffer/ProOffer";

type ProUpgradeCtaProps = {
   title?: string;
   description?: string;
   buttonCta?: string | React.ReactNode;
}

export default function ProUpgradeCta ({ title, description, buttonCta }: ProUpgradeCtaProps) {
   const { user } = useUser();
   const offer = getProOffer(user?.subscribedBefore ?? false);
   const offers = [
      "Unlimited Grxnd Tutor questions",
      "Take notes without being in class",
      "Turn your notes into quizzes",
      "Learn with flashcards made for you",
      "Create your own study plan",
   ]

   return (
      <div className="box full dfb column">
         <div className="box full dfb align-center gap-5">
            <CustomIcon size={35} url="/logo.png" />
         </div>
         <div className="box full pd-1 dfb column gap-5">
            <div className="text-xl bold-700 accent-color-gradient-dark-text">{title ?? "Get Locked In"}</div>
            <div className="text-xs full mb-1">{description ?? `Upgrade to forget about knowing what and when to study! ${offer === "trial" ? `Free for ${TRIAL_DAYS} days, then ` : ""}${PRO_PRICE}/month 🤑`}</div>
            <div className="box full dfb column" style={{ gap: "8px" }}>
               {offers.map((offer, index) => (
                  <div key={index} className="text-xs full dfb align-center gap-10">
                     <FaCheckCircle size={18} style={{ color: "var(--accent-color)" }} />
                     <span style={{ wordBreak: "break-word" }}>{offer}</span>
                  </div>
               ))}
            </div>
         </div>
         {offer === "trial" && <div className="box full pd-05"><TrialTerms /></div>}
         <div className="box fit pd-1 dfb justify-start">
            <SubscribeButton className="xs full mw-500 pd-15 pdx-4 accent-hover radius-20">
               <div className="box full dfb column align-center">
                  <span className="text-xs full bold-600 dfb justify-center align-center gap-5">
                     {buttonCta ?? (<><Crown size={17} /> {offerButton(offer) ?? "Upgrade to Pro !"}</>)}
                  </span>
                  <div className="text-t full bold-500" style={{ opacity: 0.8 }}>{offerLine(offer)}</div>
               </div>
            </SubscribeButton>
         </div>
      </div>
   )
}
