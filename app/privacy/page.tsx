import { pageMetadata } from "@/lib/seo";
import { SHOW_CONNECT_UNI } from "@/lib/lms/show";
import LegalPage from "@/components/LegalPage/LegalPage";

export const metadata = pageMetadata({ title: "Privacy Policy", description: "What Grxnd collects, why, who we share it with, and how to delete it.", path: "/privacy" });

export default function PrivacyPage () {
   return (
      <LegalPage title="Privacy Policy" updated="31 December 2026">
         <p>This policy covers the Grxnd website and the Grxnd phone app. It says what we collect, why, who we share it with, and how to delete it. Questions? Email <a href="mailto:grxndapp@gmail.com">grxndapp@gmail.com</a>.</p>

         <h2>What we collect</h2>
         <ul>
            <li><b>Your account:</b> name, email address and password (stored scrambled, not as plain text). If you sign in with Google or Apple, we get your name and email from them, or a private relay email if you choose one.</li>
            <li><b>Your studies:</b> what you tell us when you set up your account (such as subjects, level, goals and study days), and the notes, quizzes, flashcards, study plans, scores and streaks you make.</li>
            <li><b>What you upload or type:</b> photos of questions, documents, essays, lab reports and feedback.</li>
            {SHOW_CONNECT_UNI && <li><b>Your uni, if you connect it:</b> which uni it is, your courses, and copies of the files in the courses you choose. You sign in to your uni yourself and we never save that password. If your uni lets apps connect, we keep the key it gives us, locked, so we can get new files. Connecting is optional, and disconnecting deletes all of this.</li>}
            <li><b>Payments:</b> whether you have Grxnd Pro. Apple, Google or Stripe take the payment. We never see your card number.</li>
            <li><b>Visits to the website:</b> whether or not you&apos;re signed in, Vercel Analytics records the pages you open, when, the site or link that brought you, your type of device, and roughly where you are (country and city).</li>
            <li><b>How you use Grxnd:</b> when you&apos;re signed in, we also note which days you open the website or app, which set-up step you get to, whether you see the Grxnd Pro page, start to buy it and subscribe, and whether you start, cancel or pay after a free trial.</li>
            <li><b>Crashes and errors:</b> what went wrong, the page it happened on, the app version, and which account it happened to. We delete these after 90 days.</li>
            <li><b>Giveaways:</b> if you enter one, your Instagram username and your answers.</li>
         </ul>

         <h2>Why we use it</h2>
         <p>To run your account, make your study material, show your progress and leaderboard rank, provide Grxnd Pro, answer you, run giveaways you enter, understand what to improve, and keep Grxnd working and safe. We don&apos;t sell your data or use it for advertising. Other Grxnd users can see your name and score on the leaderboard, and feedback you post.</p>
         <p>Under UK data protection law we rely on our agreement with you (to provide Grxnd), your consent (for sending content to AI in the app, and for giveaways) and our legitimate interest in improving Grxnd and keeping it working and safe.</p>

         <h2>AI</h2>
         <p>Grxnd uses AI to make notes, quizzes, flashcards, answers and marking. To do that, the text, photos and documents you give an AI tool are sent through OpenRouter to AI companies, currently Anthropic and Google. The app asks for your permission first. Please don&apos;t include private information about yourself or anyone else.</p>

         <h2>Who we share it with</h2>
         <p>Only the companies that help us run Grxnd:</p>
         <ul>
            <li>Vercel (website hosting, file storage and analytics) and Neon (database)</li>
            <li>OpenRouter, Anthropic and Google (AI)</li>
            <li>Apple, Google, Stripe and RevenueCat (sign-in and payments)</li>
            <li>Google (sending emails)</li>
         </ul>
         <p>We expect them to protect your data to the same standard as this policy. Some are outside the UK, including in the United States. We may also share data if the law requires it.</p>

         <h2>How long we keep it, and deleting it</h2>
         <p>We keep your data while you have an account. You can delete your account at any time in the app (Account, then Delete Account) or on the website (Settings). That deletes your account, notes, quizzes, flashcards, study plans{SHOW_CONNECT_UNI ? ", scores and anything we copied from your uni" : " and scores"}. Photos and documents you uploaded are stored separately: email us and we&apos;ll delete those too. Payment companies keep their own records for as long as the law requires.</p>

         <h2>Your rights</h2>
         <p>You can ask us for a copy of your data, to correct it, to delete it, or to stop using it, and you can take back your consent at any time. Email us and we&apos;ll reply within one month. You can also complain to the <a href="https://ico.org.uk">Information Commissioner&apos;s Office</a>.</p>

         <h2>Age</h2>
         <p>Grxnd is for students aged 13 and over. If you think a younger child has an account, email us and we&apos;ll delete it.</p>

         <h2>Changes</h2>
         <p>If we change this policy we&apos;ll update this page and its date, and tell you about any big change.</p>
      </LegalPage>
   );
}
