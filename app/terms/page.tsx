import { pageMetadata } from "@/lib/seo";
import LegalPage from "@/components/LegalPage/LegalPage";

export const metadata = pageMetadata({ title: "Terms of Use", description: "The terms for using the Grxnd website and phone app.", path: "/terms" });

export default function TermsPage () {
   return (
      <LegalPage title="Terms of Use" updated="31 December 2026">
         <p>These terms cover the Grxnd website and phone app. By using Grxnd you agree to them. Questions? Email <a href="mailto:grxndapp@gmail.com">grxndapp@gmail.com</a>.</p>

         <h2>Who can use Grxnd</h2>
         <p>You must be 13 or over. If you&apos;re under 18, ask a parent or guardian before you subscribe.</p>

         <h2>Your account</h2>
         <p>Give us correct details and keep your password to yourself. You can delete your account whenever you like.</p>

         <h2>Grxnd Pro</h2>
         <ul>
            <li>Grxnd Pro is a monthly subscription that unlocks the study tools. It costs £3.99 a month. New subscribers who join before 2 January 2027 pay £0.99 for the first month. New subscribers who join from 2 January 2027 get the first 7 days free. Each person can have one of these offers, once. Prices in other countries may differ, and the price is always shown before you buy.</li>
            <li>It renews automatically every month until you cancel. Cancel at least 24 hours before the next renewal to avoid being charged again. You keep Pro until the end of the month you paid for. If you cancel during a free trial, you keep Pro until the trial ends and pay nothing.</li>
            <li>If a free trial turns into a paid subscription, you can change your mind within 14 days of the first payment and get your money back, less the cost of the days you used.</li>
            <li>If you subscribed in the app, payment is taken by Apple or Google, and you cancel in your phone&apos;s subscription settings. If you subscribed on the website, manage it in Settings on the website.</li>
            <li>Deleting the app or your account doesn&apos;t cancel a subscription bought through Apple or Google.</li>
            <li>Refunds for app purchases are handled by Apple or Google. For website purchases, email us. This doesn&apos;t affect your legal rights.</li>
         </ul>

         <h2>AI can be wrong</h2>
         <p>Grxnd uses AI to make study material and marking. It can make mistakes, so check anything important with your teacher or your course materials. Marks and scores are estimates, not official results. Grxnd isn&apos;t connected to the SQA or any other exam board.</p>

         <h2>Using Grxnd fairly</h2>
         <ul>
            <li>Follow your school&apos;s rules on using AI. Don&apos;t hand in Grxnd&apos;s answers as your own work.</li>
            <li>Only upload things you&apos;re allowed to share.</li>
            <li>Don&apos;t post anything illegal, abusive or hateful, and don&apos;t try to break, copy or overload Grxnd.</li>
         </ul>
         <p>We can remove content or close accounts that break these rules.</p>

         <h2>Your content</h2>
         <p>What you upload stays yours. You let us store it and process it so Grxnd can work for you.</p>

         <h2>Giveaways</h2>
         <p>Giveaways are run by Grxnd, and their rules are shown on the giveaway page. Apple and Google are not sponsors and are not involved in them.</p>

         <h2>Our responsibility</h2>
         <p>We work to keep Grxnd running but can&apos;t promise it will always be available or free of mistakes. We&apos;re not responsible for exam results. Nothing in these terms limits rights you have by law, or our responsibility where the law doesn&apos;t allow it to be limited.</p>

         <h2>The law</h2>
         <p>These terms follow the law of the part of the UK where you live. If we change them we&apos;ll update this page and its date.</p>
      </LegalPage>
   );
}
