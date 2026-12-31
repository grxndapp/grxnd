import { Tick } from "./Brand";

export default function Problem () {
   return <section className="lp-section">
      <div className="lp-wrap">
         <h2 className="lp-title">You sat down to study. <span>An hour later, you’re still picking a topic.</span></h2>
         <div className="lp-compare">
            <div className="lp-compare-before">
               <h3>On your own</h3>
               <ul>
                  <li>Rewriting notes you already know</li>
                  <li>Guessing what might come up</li>
                  <li>Finding out you’re behind the night before</li>
               </ul>
            </div>
            <div className="lp-compare-after">
               <h3>With Grxnd</h3>
               <ul>
                  <li><Tick /> Open it and start today’s first task</li>
                  <li><Tick /> Practise every topic in your course</li>
                  <li><Tick /> See which topics need more work, early</li>
               </ul>
            </div>
         </div>
      </div>
   </section>
}
