"use client";
import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";

type Props = { size?: number; className?: string };

/** Decorative illustration: keep the accessible loading message in parent HTML. */
export default function QuizStudyLoader({ size = 320, className }: Props) {
   const reduced = useReducedMotion();
   const id = useId();
   const blue = `${id}-blue`, pot = `${id}-pot`, tray = `${id}-tray`;
   const loop = (duration: number, delay = 0) => ({
      duration: reduced ? 0 : duration, delay: reduced ? 0 : delay,
      repeat: reduced ? 0 : Infinity, ease: "easeInOut" as const,
   });
   const sway = { transformBox: "fill-box" as const, transformOrigin: "50% 100%" };

   return (
      <svg width={size} height={size * 300 / 400} viewBox="0 0 400 300"
         fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"
         focusable="false" className={className}
         style={{ display: "block", width: size, maxWidth: "100%", height: "auto" }}>
         <defs>
         <linearGradient id={blue} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#C4E6FF" /><stop offset="1" stopColor="#79B6EF" />
         </linearGradient>
         <linearGradient id={pot} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#F9D9C6" /><stop offset="1" stopColor="#E9AD99" />
         </linearGradient>
         <linearGradient id={tray} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#F2F4FF" /><stop offset="1" stopColor="#D4DDF6" />
         </linearGradient>
         </defs>

         {/* A shallow oval tray grounds the collection; the canvas is transparent. */}
         <ellipse cx="200" cy="266" rx="157" ry="13" fill="#7187BC" opacity=".09" />
         <path d="M29 236C29 211 371 211 371 236V245C371 275 29 275 29 245Z"
         fill={`url(#${tray})`} stroke="#BBCBE7" strokeWidth="1.5" />
         <ellipse cx="200" cy="235" rx="171" ry="27" fill="#F2F6FF" stroke="#C7D6ED" strokeWidth="1.5" />
         <path d="M51 245Q200 278 349 245" stroke="white" strokeWidth="2" opacity=".8" />

         {/* Plant: the stems pivot at the soil, while the pot stays grounded. */}
         <g transform="translate(301 66)">
         <motion.g animate={{ rotate: reduced ? 0 : [0, 4, 0, -4, 0] }} transition={loop(4.8)} style={sway}>
            <path d="M22 109Q27 62 19 23M24 79L3 60M25 62L45 43M22 44L8 30"
               stroke="#6C9E8A" strokeWidth="3" strokeLinecap="round" />
            <path d="M19 29C0 23 7 5 19 0C31 13 31 23 19 29Z" fill="#A3D4BC" />
            <path d="M10 35C-8 36-14 23-12 14C4 13 12 22 10 35Z" fill="#B8DFC9" />
            <path d="M25 66C25 45 40 36 55 39C53 56 44 67 25 66Z" fill="#8FC5AB" />
            <path d="M8 65C-12 69-23 57-24 43C-7 40 7 47 8 65Z" fill="#9BCFB5" />
            <path d="M25 91C32 74 47 71 58 76C52 91 39 97 25 91Z" fill="#B8DFC9" />
         </motion.g>
         <ellipse cx="23" cy="150" rx="31" ry="6" fill="#6A829F" opacity=".1" />
         <path d="M-7 106H53L46 144Q44 152 23 152Q2 152 0 144Z" fill={`url(#${pot})`} stroke="#D6A293" strokeWidth="1.5" />
         <ellipse cx="23" cy="106" rx="30" ry="7" fill="#FBE4D5" stroke="#D6A293" strokeWidth="1.5" />
         <ellipse cx="23" cy="106" rx="23" ry="3.5" fill="#B18E7F" />
         <path d="M5 117L8 138" stroke="#FFF2E6" strokeWidth="4" strokeLinecap="round" />
         </g>

         {/* Three stacked books rise a few pixels independently. */}
         {[
         { x: 148, y: 220, w: 135, color: "#A9C7F3", edge: "#779ACA", delay: 0 },
         { x: 157, y: 199, w: 119, color: "#C4BCEB", edge: "#9C92C3", delay: .25 },
         { x: 149, y: 178, w: 127, color: "#A7D5C6", edge: "#79AC9B", delay: .5 },
         ].map((b) => <motion.g key={b.y} animate={{ y: reduced ? 0 : [0, -3, 0] }} transition={loop(3.6, b.delay)}>
         <rect x={b.x} y={b.y} width={b.w} height="20" rx="5" fill={b.color} stroke={b.edge} strokeWidth="1.5" />
         <path d={`M${b.x + 15} ${b.y + 4}H${b.x + b.w - 4}V${b.y + 16}H${b.x + 15}Q${b.x + 9} ${b.y + 10} ${b.x + 15} ${b.y + 4}`} fill="#FFFCF6" />
         <path d={`M${b.x + 20} ${b.y + 8}H${b.x + b.w - 9}M${b.x + 23} ${b.y + 12}H${b.x + b.w - 9}`} stroke="#E0E3E8" strokeWidth="1" />
         <path d={`M${b.x + 5} ${b.y + 5}V${b.y + 14}`} stroke="white" strokeOpacity=".5" strokeWidth="2" strokeLinecap="round" />
         {b.y === 178 && <path d="M242 181H252V207L247 203L242 207Z" fill="#EBAA99" />}
         </motion.g>)}

         {/* Stationery rocks inside the box, whose front masks the lower ends. */}
         <g transform="translate(177 86)">
         <rect x="0" y="44" width="61" height="46" rx="7" fill="#BBC7E5" />
         <motion.g animate={{ rotate: reduced ? -10 : [-10, -15, -10] }} transition={loop(3.2)} style={sway}>
            <rect x="8" y="10" width="9" height="67" rx="2" fill="#F0CD83" />
            <path d="M8 10L12.5-2L17 10Z" fill="#E6BF9E" /><path d="M11 2L12.5-2L14 2Z" fill="#586D94" />
            <path d="M11 15V66" stroke="#FFE6B5" strokeWidth="2" />
         </motion.g>
         <motion.g animate={{ y: reduced ? 0 : [0, -6, 0] }} transition={loop(2.8, .4)}>
            <rect x="25" y="0" width="10" height="75" rx="4" fill="#92BFEA" />
            <rect x="25" y="0" width="10" height="22" rx="4" fill="#BDDFFC" />
            <path d="M32 5V22" stroke="#6C96C3" strokeWidth="2" strokeLinecap="round" />
         </motion.g>
         <motion.g animate={{ rotate: reduced ? 12 : [12, 18, 12] }} transition={loop(3.7, .2)} style={sway}>
            <rect x="42" y="12" width="9" height="65" rx="2" fill="#B6ACE2" />
            <path d="M42 12L46.5 0L51 12Z" fill="#E6BF9E" /><path d="M45 4L46.5 0L48 4Z" fill="#586D94" />
            <path d="M45 17V66" stroke="#D8D0F4" strokeWidth="2" />
         </motion.g>
         <path d="M-3 49Q30 40 64 49L59 85Q58 92 50 92H10Q2 92 1 85Z" fill={`url(#${blue})`} stroke="#82AAD5" strokeWidth="1.5" />
         <path d="M8 56L11 80" stroke="#E9F6FF" strokeWidth="4" strokeLinecap="round" />
         <rect x="22" y="61" width="20" height="17" rx="5" fill="#ECF6FF" opacity=".85" />
         <path d="M27 69L31 73L38 65" stroke="#7EA9D1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
         </g>

         {/* Calculator gently bobs; its keys light in a repeating sequence. */}
         <g transform="translate(56 117) rotate(-10 42 61)">
         <motion.g animate={{ y: reduced ? 0 : [0, -7, 0], rotate: reduced ? 0 : [0, 2, 0] }} transition={loop(3.2)} style={sway}>
            <rect x="0" y="5" width="83" height="120" rx="15" fill="#78A8D5" />
            <rect width="83" height="120" rx="15" fill={`url(#${blue})`} stroke="#7EA8D4" strokeWidth="1.5" />
            <path d="M9 26V17Q9 8 18 8H65" stroke="#EDF8FF" strokeWidth="3" strokeLinecap="round" />
            <rect x="12" y="17" width="59" height="29" rx="6" fill="#F1F8EC" stroke="#91B2BB" strokeWidth="1.5" />
            <path d="M21 32H30M25.5 27.5V36.5M40 29H47M40 35H47" stroke="#74978E" strokeWidth="2.5" strokeLinecap="round" />
            <motion.path d="M56 25H63V38H56Z" stroke="#74978E" strokeWidth="2"
               animate={{ opacity: reduced ? 1 : [1, 1, .25, 1] }} transition={loop(2.4)} />
            {Array.from({ length: 9 }, (_, i) => <motion.rect key={i}
               x={13 + i % 3 * 20} y={56 + Math.floor(i / 3) * 18} width="16" height="13" rx="4"
               fill={i === 8 ? "#F0C984" : "#F2F7FF"}
               animate={{ opacity: reduced ? 1 : [1, .55, 1] }} transition={loop(2.4, i * .12)} />)}
         </motion.g>
         </g>

         {/* Small glints keep the silhouette airy. */}
         {[{x:78,y:87,s:1},{x:270,y:53,s:.8},{x:354,y:155,s:.65}].map((p, i) =>
         <g key={i} transform={`translate(${p.x} ${p.y}) scale(${p.s})`}>
            <motion.path d="M0-8Q1-1 8 0Q1 1 0 8Q-1 1-8 0Q-1-1 0-8Z" fill="#A7C7EC"
               animate={{ opacity: reduced ? .65 : [.3, .9, .3], scale: reduced ? 1 : [.85, 1.1, .85] }}
               transition={loop(3, i * .6)} style={{transformBox:"fill-box",transformOrigin:"50% 50%"}} />
         </g>)}
      </svg>
   );
}
