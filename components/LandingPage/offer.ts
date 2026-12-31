/** The two offers the landing page can show. app/page.tsx picks one with trialIsOn() and passes it down. */
export type Offer = {
   cta: string;
   heading: string;
   headingAfter: string;
   price: string;
   priceNote: string;
   then: string;
   line: string;
   cancelAnswer: string;
};

export const offers: Record<"firstMonth" | "freeTrial", Offer> = {
   firstMonth: {
      cta: "Get started for 99p",
      heading: "Your first month for 99p.",
      headingAfter: "Then £3.99 a month.",
      price: "99p",
      priceNote: "for your first month",
      then: "Then £3.99 a month until you cancel. For new subscribers.",
      line: "First month 99p, then £3.99 a month until you cancel.",
      cancelAnswer: "Any time. You keep Grxnd Pro until the end of the month you’ve paid for.",
   },
   freeTrial: {
      cta: "Start my free trial",
      heading: "Try Grxnd Pro free for 7 days.",
      headingAfter: "Then £3.99 a month.",
      price: "£0",
      priceNote: "for your first 7 days",
      then: "Then £3.99 a month until you cancel. Cancel before the trial ends and you pay nothing. For new subscribers.",
      line: "7 days free, then £3.99 a month until you cancel.",
      cancelAnswer: "Any time. Cancel before your free trial ends and you pay nothing. After that, you keep Grxnd Pro until the end of the month you’ve paid for.",
   },
};
