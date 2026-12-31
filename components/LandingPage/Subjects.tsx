import {
   AdministrationLoader, AnySubjectLoader, BiologyLoader, ChemistryLoader,
   ComputerScienceLoader, EnglishLoader, MathLoader, PhysicsLoader
} from "../SubjectLoaders/SubjectLoaders";

const subjects = [
   ["Maths", MathLoader], ["English", EnglishLoader], ["Biology", BiologyLoader], ["Chemistry", ChemistryLoader],
   ["Physics", PhysicsLoader], ["Computing", ComputerScienceLoader], ["Administration", AdministrationLoader], ["Your own subject", AnySubjectLoader],
] as const;

export default function Subjects () {
   return <section className="lp-section lp-section-tint" id="subjects">
      <div className="lp-wrap">
         <h2 className="lp-title">Over 1,100 topics. <span>All matched to your course.</span></h2>
         <p className="lp-lead">National 5, Higher and Advanced Higher are all here. At university? Add your modules and upload your own lecture slides.</p>
         <ul className="lp-subjects">
            {subjects.map(([name, Art]) => <li key={name}><Art size={104} />{name}</li>)}
         </ul>
      </div>
   </section>
}
