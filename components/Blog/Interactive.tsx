"use client";
import { useId, useState } from "react";
import { Check } from "lucide-react";
import RichText from "./RichText";
import type { Block } from "./types";

type Props<T extends Block["type"]> = { block: Extract<Block, { type: T }> };

export function Checklist ({ block }: Props<"checklist">) {
   const [done, setDone] = useState<number[]>([]);
   const all = done.length === block.items.length;
   const toggle = (i: number) => setDone(done.includes(i) ? done.filter(n => n !== i) : [...done, i]);

   return <div className="blog-card">
      <div className="blog-card-top">
         <h3>{block.title}</h3>
         <span className="blog-count" role="status">{all ? "All done!" : `${done.length} of ${block.items.length}`}</span>
      </div>
      <ul className="blog-checklist">
         {block.items.map((item, i) => <li key={item}>
            <label>
               <input type="checkbox" checked={done.includes(i)} onChange={() => toggle(i)} />
               <i aria-hidden="true"><Check size={17} strokeWidth={3.2} /></i>
               <span>{item}</span>
            </label>
         </li>)}
      </ul>
   </div>
}

/** Every option stays in the page, so Google can read the ones that aren't open. */
export function Picker ({ block }: Props<"picker">) {
   const [active, setActive] = useState(0);
   const id = useId();

   const move = (e: React.KeyboardEvent) => {
      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      const next = (active + step + block.options.length) % block.options.length;
      setActive(next);
      document.getElementById(`${id}-tab-${next}`)?.focus();
   };

   return <div className="blog-card">
      <h3 id={`${id}-question`}>{block.question}</h3>
      <div className="blog-tabs" role="tablist" aria-labelledby={`${id}-question`} onKeyDown={move}>
         {block.options.map(({ label }, i) => <button
            type="button" role="tab" key={label} id={`${id}-tab-${i}`} aria-controls={`${id}-panel-${i}`}
            aria-selected={i === active} tabIndex={i === active ? 0 : -1} onClick={() => setActive(i)}
         >{label}</button>)}
      </div>
      <div className="blog-panels">
         {block.options.map(({ label, title, steps }, i) => <div
            role="tabpanel" key={label} id={`${id}-panel-${i}`} aria-labelledby={`${id}-tab-${i}`} data-open={i === active}
         >
            <h4>{title}</h4>
            <ol>{steps.map((step, n) => <li key={step}><i aria-hidden="true">{n + 1}</i><span><RichText text={step} /></span></li>)}</ol>
         </div>)}
      </div>
   </div>
}

export function Recall ({ block }: Props<"recall">) {
   const [open, setOpen] = useState<number[]>([]);
   return <div className="blog-recall">
      {block.cards.map(({ question, answer }, i) => {
         const shown = open.includes(i);
         return <button type="button" key={question} aria-expanded={shown} onClick={() => setOpen(shown ? open.filter(n => n !== i) : [...open, i])}>
            <span className="blog-recall-inner" data-open={shown}>
               <span className="blog-recall-front" aria-hidden={shown}><strong>{question}</strong><small>Tap for the answer</small></span>
               <span className="blog-recall-back" aria-hidden={!shown}><strong>{answer}</strong></span>
            </span>
         </button>
      })}
   </div>
}
