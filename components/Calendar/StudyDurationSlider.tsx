"use client";
import { useState } from "react";
import styles from "./StudyDurationSlider.module.css";

export const durations = [
  { minutes: 30, label: "30 mins", text: "30 minutes" },
  { minutes: 60, label: "1 hr", text: "1 hour" },
  { minutes: 120, label: "2 hrs", text: "2 hours" },
  { minutes: 180, label: "3 hrs", text: "3 hours" },
  { minutes: 240, label: "4 hrs", text: "4 hours" },
  { minutes: 300, label: "5+ hrs", text: "5 hours or more" },
] as const;

type Props = {
  value?: number;
  defaultValue?: number;
  onChange?: (minutes: number) => void;
  /** Leave out the lengths above this. */
  max?: number;
  label?: string;
  name?: string;
};

export default function StudyDurationSlider ({ value, defaultValue = 60, onChange, max = Infinity, label = "Study duration", name }: Props) {
   const points = durations.filter(point => point.minutes <= max);
   const [local, setLocal] = useState(defaultValue);
   const minutes = value ?? local;
   const last = points.length - 1;

   // The slider uses indices so the first half-hour step has equal width.
   const index = points.reduce<number>((best, point, i) =>
      Math.abs(point.minutes - minutes) < Math.abs(points[best].minutes - minutes)
         ? i : best, 0);
   const selected = points[index];
   const position = (i: number) => (100 * i / last) + "%";

   function choose(i: number) {
      if (i === index) return;
      const next = points[i].minutes;
      if (value === undefined) setLocal(next);
      onChange?.(next);
   }

   return (
      <div className={styles.root} dir="ltr">
         <input
            className={styles.input}
            type="range"
            min={0}
            max={last}
            step={1}
            value={index}
            aria-label={label}
            aria-valuetext={selected.text}
            onChange={e => choose(e.currentTarget.valueAsNumber)}
         />
         <div className={styles.track} aria-hidden="true">
            <div className={styles.fill} style={{ width: position(index) }} />
            {points.map((point, i) => (
               <i key={point.minutes} style={{ left: position(i) }} />
            ))}
            <div className={styles.thumb} style={{ left: position(index) }} />
         </div>
         {name && <input type="hidden" name={name} value={selected.minutes} />}
      </div>
   );
}
