import { Lightbulb } from "lucide-react";
import { Tick } from "../LandingPage/Brand";
import StartButton from "../LandingPage/StartButton";
import { StudyPlannerLoader } from "../SubjectLoaders/SubjectLoaders";
import { Checklist, Picker, Recall } from "./Interactive";
import RichText from "./RichText";
import type { Block } from "./types";

export default function PostBlock ({ block }: { block: Block }) {
   switch (block.type) {
      case "text": return <p><RichText text={block.text} /></p>
      case "checklist": return <Checklist block={block} />
      case "picker": return <Picker block={block} />
      case "recall": return <Recall block={block} />

      case "lights": return <ul className="blog-lights">
         {(["red", "amber", "green"] as const).map(colour => <li key={colour} data-colour={colour}>
            <strong>{colour[0].toUpperCase() + colour.slice(1)}</strong>
            <span>“{block[colour]}”</span>
         </li>)}
      </ul>

      case "compare": return <div className="blog-compare">
         <div><h3>{block.beforeTitle}</h3><ul>{block.before.map(item => <li key={item}>{item}</li>)}</ul></div>
         <div><h3>{block.afterTitle}</h3><ul>{block.after.map(item => <li key={item}><Tick /> {item}</li>)}</ul></div>
      </div>

      case "steps": return <ol className="blog-steps">
         {block.items.map(({ title, text }, i) => <li key={title}>
            <i aria-hidden="true">{i + 1}</i>
            <div><h3>{title}</h3><p><RichText text={text} /></p></div>
         </li>)}
      </ol>

      case "week": return <ol className="blog-week">
         {block.days.map(({ day, blocks, note }) => <li key={day}>
            <strong>{day}</strong>
            {blocks.map(name => <span key={name}>{name}</span>)}
            {note && <em>{note}</em>}
         </li>)}
      </ol>

      case "tip": return <aside className="blog-tip"><Lightbulb size={24} aria-hidden="true" /><p><RichText text={block.text} /></p></aside>

      case "questions": return <div className="blog-questions">
         {block.items.map(({ question, answer }) => <details key={question}><summary>{question}</summary><p><RichText text={answer} /></p></details>)}
      </div>

      case "grxnd": return <div className="blog-grxnd">
         <div className="blog-grxnd-art"><StudyPlannerLoader size={190} /></div>
         <div>
            <h3>{block.title}</h3>
            <p>{block.text}</p>
            <ul>{block.points.map(point => <li key={point}><Tick /> {point}</li>)}</ul>
            <StartButton label={block.button} />
         </div>
      </div>
   }
}
