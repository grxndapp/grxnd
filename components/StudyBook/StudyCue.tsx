'use client'
import { useEffect, useRef, useState } from "react";
import type { Cue, CueLayer } from "@/lib/studyCues";

/** The coloured tile that floats beside the book in onboarding, with a little moving picture in it. */
export default function StudyCue ({ cue }: { cue: Cue }) {
   const [last, setLast] = useState(cue);
   const [on, setOn] = useState(false);
   // The same picture updates straight away (more days picked). A new one pops in after the old one goes.
   const shown = last.key === cue.key ? cue : last;
   const first = useRef(true);
   const tile = useRef<HTMLDivElement>(null);

   useEffect(() => {
      setOn(false);
      const timer = setTimeout(() => { first.current = false; setLast(cue); setOn(true); }, first.current ? 620 : 150);
      return () => clearTimeout(timer);
   }, [cue.key]);

   useEffect(() => {
      if (first.current || calm()) return;
      tile.current?.animate([{ scale: 1 }, { scale: 1.1, offset: 0.3 }, { scale: 1 }], { duration: 300, easing: "ease-out" });
   }, [cue]);

   const look = { "--face": shown.face, "--edge": shown.edge, "--ink": shown.ink ?? "white" } as React.CSSProperties;

   return (
      <div className="cue" aria-hidden="true">
         <div className={`cue-pop ${on ? "on" : ""}`}>
            <div ref={tile} className={`cue-tile ${(shown.text?.length ?? 0) > 3 ? "long" : ""}`} style={look}>
               {shown.text ?? (
                  <svg viewBox="0 0 40 40" fill="none" strokeLinecap="round" strokeLinejoin="round">
                     {shown.layers?.map((layer, i) => <Layer key={`${shown.key}${i}`} {...layer} />)}
                  </svg>
               )}
            </div>
         </div>
      </div>
   )
}

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Layer ({ shapes, origin = [20, 20], move }: CueLayer) {
   const ref = useRef<SVGGElement>(null);

   useEffect(() => {
      if (!move || calm()) return;
      const steps = move.at.map((offset, i) => {
         const value = (list: number[] | undefined, still: number) => list ? list[i] : still;
         const scale = value(move.scale, 1);
         return {
            offset, opacity: value(move.opacity, 1), easing: move.linear ? "linear" : "ease-in-out",
            transform: `translate(${value(move.x, 0)}px, ${value(move.y, 0)}px) rotate(${value(move.rotate, 0)}deg) scale(${scale * value(move.scaleX, 1)}, ${scale * value(move.scaleY, 1)})`,
         };
      });
      const moving = ref.current?.animate(steps, { duration: move.ms, iterations: Infinity });
      return () => moving?.cancel();
      // A picture's movement never changes, only which picture is shown.
   }, []);

   return (
      <g ref={ref} style={{ transformOrigin: `${origin[0]}px ${origin[1]}px` }}>
         {shapes.map(({ d, fill, stroke, w }, i) => <path key={i} d={d} fill={fill} stroke={stroke} strokeWidth={w} />)}
      </g>
   )
}
