'use client'

const items = [
   ["Which levels can I study?", "Grxnd supports National 5, Higher and Advanced Higher revision. At university, you can create a subject for each module and use your own lecture materials."],
   ["How is my study plan built?", "Choose your subject, exam date, study days and session length. Grxnd uses those details to organise tasks for each study day."],
   ["Can I use my own notes?", "Yes. Upload your notes or lecture slides and use them to generate practice quizzes and flashcards."],
   ["Does the Exam Ready Score predict my grade?", "It’s a guide to your progress based on practice in Grxnd. Use past papers and feedback from your teacher or lecturer to check your readiness too."]
];
export default function FAQ() {
   return <section className="GrxndLandingContentSection GrxndLandingFAQSection" id="grxnd-landing-faq"><h2 className="GrxndLandingSectionHeading">Questions, answered.</h2>
      {items.map(([q, a]) => <details className="GrxndLandingFAQItem" key={q}><summary className="GrxndLandingFAQQuestion">{q}</summary><p className="GrxndLandingFAQDescription">{a}</p></details>)}</section>
}