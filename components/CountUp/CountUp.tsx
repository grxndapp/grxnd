'use client'
import { useEffect, useRef, useState } from "react";
import { motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { formatNumber } from "@/utils/num";

type CountUpProps = {
   value: number;
   className?: string;
   durationMs?: number;
}

/**
 * Counts up to `value` with commas and lands with a small bounce. If `value` changes later,
 * it carries on from the number on screen. The app's version is src/components/ui/CountUp.tsx.
 */
export default function CountUp ({ value, className, durationMs = 800 }: CountUpProps) {
   const reduced = useReducedMotion();
   const controls = useAnimationControls();
   const [shown, setShown] = useState(0);
   const latest = useRef(0);

   useEffect(() => {
      const from = latest.current;
      if (reduced || from === value) return;
      let frame = 0;
      const start = performance.now();
      function tick () {
         const progress = Math.min(1, (performance.now() - start) / durationMs);
         latest.current = progress === 1 ? value : Math.round(from + (value - from) * (1 - (1 - progress) ** 3));
         setShown(latest.current);
         if (progress < 1) {
            frame = requestAnimationFrame(tick);
            return;
         }
         controls.start({ scale: [1, 1.1, 1], transition: { duration: 0.33, times: [0, 0.33, 1], ease: "easeOut" } });
      }
      frame = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(frame);
   }, [value, durationMs, reduced, controls]);

   // Screen readers get the final number, not every step on the way.
   return (
      <motion.div animate={controls} role="img" aria-label={formatNumber(value, { useCommas: true })} style={{ width: "100%" }}>
         <div className={className} aria-hidden="true">
            {formatNumber(reduced ? value : shown, { useCommas: true })}
         </div>
      </motion.div>
   );
}
