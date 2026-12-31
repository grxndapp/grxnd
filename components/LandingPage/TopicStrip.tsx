const topics = [
   ["Higher Biology", "DNA Structure"],
   ["National 5 Maths", "Simplifying Surds"],
   ["Higher Physics", "Equations of Motion"],
   ["National 5 English", "Context Clues"],
   ["Advanced Higher Maths", "Composite Functions"],
   ["Higher Chemistry", "Ionisation Energy"],
   ["National 5 Computing", "Structure Diagrams"],
   ["Advanced Higher Biology", "Buffers and pH"],
   ["National 5 Physics", "Vectors and Scalars"],
   ["Higher Administration", "Planning, Delegation and Priorities"],
];

export default function TopicStrip () {
   return <div className="lp-strip" role="region" aria-label="Some of the topics in Grxnd" data-ticker>
      <div className="lp-strip-track">
         {[0, 1].map(copy => <ul key={copy} aria-hidden={copy === 1}>
            {topics.map(([course, topic]) => <li key={topic}><small>{course}</small>{topic}</li>)}
         </ul>)}
      </div>
   </div>
}
