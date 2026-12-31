import { FlashcardsIllustration, NotesIllustration, QuizIllustration } from "../StudyMethodIcons/StudyMethodIcons";

const days = ["M", "T", "W", "T", "F", "S", "S"];
const studyDays = [0, 2, 3, 5];

export default function Steps () {
   return <section className="lp-section lp-section-tint" id="how-it-works">
      <div className="lp-wrap">
         <h2 className="lp-title">Set it up once. <span>Then just turn up.</span></h2>
         <ol className="lp-steps">
            <li>
               <div className="lp-step-art" aria-hidden="true">
                  <div className="lp-mini">
                     <small>Subject</small><strong>Higher Chemistry</strong>
                     <small>Study days</small>
                     <div className="lp-days">{days.map((day, i) => <span key={i} data-on={studyDays.includes(i)}>{day}</span>)}</div>
                  </div>
               </div>
               <h3>Tell us about your exam</h3>
               <p>Pick your subject, exam date and the days you can study.</p>
            </li>
            <li>
               <div className="lp-step-art" aria-hidden="true">
                  <div className="lp-mini lp-mini-list">
                     <span><NotesIllustration size={30} /> Read your notes</span>
                     <span><FlashcardsIllustration size={30} /> Flip your flashcards</span>
                     <span><QuizIllustration size={30} /> Take a quiz</span>
                  </div>
               </div>
               <h3>Do today’s tasks</h3>
               <p>Short tasks, one after the other. Grxnd makes the notes, flashcards and quizzes for you.</p>
            </li>
            <li>
               <div className="lp-step-art" aria-hidden="true">
                  <div className="lp-mini lp-mini-score">
                     <div className="lp-ring"><b>78%</b></div>
                     <span>Exam Ready Score</span>
                  </div>
               </div>
               <h3>See how ready you are</h3>
               <p>Your Exam Ready Score shows how practice is going, so you know where to spend your time.</p>
            </li>
         </ol>
      </div>
   </section>
}
