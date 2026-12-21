"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

type CountdownProps = {
   onComplete?: () => void;
   className?: string;
};

export default function Countdown({ onComplete, className }: CountdownProps) {
   const [count, setCount] = useState(3);
   const reducedMotion = useReducedMotion();
   const callback = useRef(onComplete);

   useEffect(() => {
      callback.current = onComplete;
   }, [onComplete]);

   useEffect(() => {
      const timers = [2, 1, 0].map((next, index) =>
         window.setTimeout(() => {
            setCount(next);
            if (next === 0) callback.current?.();
         }, (index + 1) * 1000)
      );
      return () => timers.forEach(timer => window.clearTimeout(timer));
   }, []);

   if (count === 0) return null;

   return (
      <div className={className} role="timer" aria-label="Countdown in seconds"
         style={{ display: "grid", placeItems: "center" }}>
         <motion.span key={count}
            initial={reducedMotion ? false : { scale: 0.8 }}
            animate={{ scale: reducedMotion ? 1 : [0.8, 1.12, 1] }}
            transition={{ duration: reducedMotion ? 0 : 0.32, ease: "easeOut" }}
            className="accent-color-gradient-dark-text"
            style={{ fontFamily: "inherit", fontSize: "clamp(4rem, 16vw, 7rem)",
               fontWeight: 800, lineHeight: 1 }}>
            {count}
         </motion.span>
      </div>
   );
}
