import type { Offer } from "./offer";

const items = [
   ["Which levels can I study?", "Grxnd covers National 5, Higher and Advanced Higher. At university, you can create a subject for each module and use your own lecture materials."],
   ["How is my study plan built?", "Choose your subject, exam date, study days and session length. Grxnd uses those details to set the tasks for each study day."],
   ["Can I use my own notes?", "Yes. Upload your notes or lecture slides and use them to make practice quizzes and flashcards."],
   ["Does the Exam Ready Score predict my grade?", "It’s a guide to your progress based on practice in Grxnd. Use past papers and feedback from your teacher or lecturer to check your readiness too."],
   ["Does it work on my phone?", "Yes. There’s an app for iPhone, and the website works in the browser on any phone, tablet or computer. Your account is the same on both."],
];

export default function FAQ ({ offer }: { offer: Offer }) {
   return <section className="lp-section" id="faq">
      <div className="lp-wrap lp-faq">
         <h2 className="lp-title">Questions? <span>Answered.</span></h2>
         <div>{[...items, ["Can I cancel?", offer.cancelAnswer]].map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
      </div>
   </section>
}
