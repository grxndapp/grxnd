"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FeedbackLoader } from "@/components/Onboarding/GrxndOnboardingLoaders";

type CounterProps = {
   points?: number;
   durationMs?: number;
   onImpact?: () => void;
};

function CounterRun({ points, durationMs, onImpact }: Required<Omit<CounterProps, "onImpact">> & Pick<CounterProps, "onImpact">) {
   const reduced = useReducedMotion();
   const [value, setValue] = useState(0);
   const [landed, setLanded] = useState(false);

   useEffect(() => {
      let frame: number;
      const start = performance.now();
      function tick(now: number) {
         const progress = reduced || durationMs === 0 ? 1 : Math.min(1, (now - start) / durationMs);
         if (progress >= 1) {
            setValue(points);
            setLanded(true);
            return;
         }
         setValue(Math.floor(points * (1 - (1 - progress) ** 1.7)));
         frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(frame);
   }, [points, durationMs, reduced]);

   useEffect(() => {
      if (landed) onImpact?.();
   }, [landed, onImpact]);

   return (
      <div aria-label={`${points} welcome points`} role="img" style={{ textAlign: "center" }}>
         <motion.strong aria-hidden="true"
            className="accent-color-gradient-dark-text"
            initial={false}
            animate={landed && !reduced ? { scale: [1, 1.48, 0.90, 1.09, 1] } : { scale: 1 }}
            transition={{ duration: 0.58, times: [0, 0.18, 0.46, 0.72, 1], ease: "easeOut" }}
            style={{ width: "fit-content", padding: "0 10px", display: "block", fontSize: "clamp(3rem, 12vw, 4.75rem)",
               fontWeight: 800, lineHeight: 1, letterSpacing: "-0.035em" }}>
            +{reduced ? points : value}
         </motion.strong>
         {/* <span aria-hidden="true" style={{ display: "block", marginTop: 8, fontWeight: 600 }}>Welcome points</span> */}
      </div>
   );
}

export function PointsCounter({ points = 300, durationMs = 620, onImpact }: CounterProps) {
   return <CounterRun key={`${points}:${durationMs}`} points={points} durationMs={durationMs} onImpact={onImpact} />;
}

const colours = ["#1121ff", "#85c5ff", "#ffbe53", "#ff85a6", "#70d6b3"];
function Confetti() {
   const canvasRef = useRef<HTMLCanvasElement>(null);

   useEffect(() => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(320 * ratio);
      canvas.height = Math.round(250 * ratio);
      ctx.scale(ratio, ratio);

      const pieces = Array.from({ length: 320 }, (_, index) => {
         const side = index % 2 === 0 ? -1 : 1;
         return {
            x: 160 + side * (20 + Math.random() * 18), y: 148 + Math.random() * 16,
            vx: side * (18 + Math.random() * 120), vy: -180 - Math.random() * 200,
            angle: Math.random() * Math.PI, spin: Math.random() * 14 - 7,
            width: 2 + Math.random() * 3, height: 3 + Math.random() * 5,
            delay: Math.random() * 0.15, colour: colours[index % colours.length],
         };
      });

      const start = performance.now();
      let frame: number;
      function draw(now: number) {
         if (!ctx) return;
         const elapsed = (now - start) / 1000;
         ctx.clearRect(0, 0, 320, 250);
         if (elapsed >= 1.65) return;
         for (const p of pieces) {
            const t = elapsed - p.delay;
            if (t < 0 || t >= 1.5) continue;
            ctx.save();
            ctx.translate(p.x + p.vx * t, p.y + p.vy * t + 270 * t * t);
            ctx.rotate(p.angle + p.spin * t);
            ctx.globalAlpha = Math.min(1, (1.5 - t) / 0.35);
            ctx.fillStyle = p.colour;
            ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
            ctx.restore();
         }
         frame = requestAnimationFrame(draw);
      }
      frame = requestAnimationFrame(draw);
      return () => cancelAnimationFrame(frame);
   }, []);

   return <canvas ref={canvasRef} aria-hidden="true"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} />;
}

export default function OnboardingPointsCelebration() {
   const [landed, setLanded] = useState(false);
   const impact = useCallback(() => setLanded(true), []);
   const reduced = useReducedMotion();

   return (
      <div style={{ display: "grid", justifyItems: "center", fontFamily: "inherit" }}>
         <div style={{ position: "relative", width: "min(100%, 320px)", aspectRatio: "320 / 250",
            display: "grid", alignItems: "end", justifyItems: "center" }}>
            <motion.div initial={false}
               animate={landed && !reduced ? { y: [0, 3, -17, 0], scale: [1, 0.97, 1.04, 1] } : { y: 0, scale: 1 }}
               transition={{ duration: 0.42, times: [0, 0.15, 0.53, 1] }}>
               <FeedbackLoader size={206} />
            </motion.div>
            {landed && !reduced && <Confetti />}
         </div>
         <PointsCounter onImpact={impact} />
      </div>
   );
}
