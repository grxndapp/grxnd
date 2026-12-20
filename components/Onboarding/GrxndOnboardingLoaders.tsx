"use client";

import { useId, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

/** Decorative transparent loaders. Put accessible loading text in parent HTML. */
export type LoaderProps = { size?: number; className?: string };

type Track = number | number[];
const startOf = (v: Track) => Array.isArray(v) ? v[0] : v;
const endOf = (v: Track) => Array.isArray(v) ? v[v.length - 1] : v;

function Action({ children, x = 0, y = 0, rotate = 0, scale = 1, opacity = 1,
  duration = 1, delay = 0, origin = "50% 50%" }: {
  children: ReactNode; x?: Track; y?: Track; rotate?: Track; scale?: Track;
  opacity?: Track; duration?: number; delay?: number; origin?: string;
}) {
  const reduced = useReducedMotion();
  const close = (v: Track): Track => Array.isArray(v) && v[0] !== v[v.length - 1] ? [...v, v[0]] : v;
  const tracks = { x: close(x), y: close(y), rotate: close(rotate), scale: close(scale), opacity: close(opacity) };
  const initial = Object.fromEntries(Object.entries(tracks).map(([k, v]) => [k, startOf(v)]));
  const final = Object.fromEntries(Object.entries(tracks).map(([k, v]) => [k, endOf(v)]));
  return <motion.g initial={reduced ? false : initial} animate={reduced ? final : tracks}
    transition={{ type: "tween", duration: reduced ? 0 : duration, delay: reduced ? 0 : delay, ease: "easeInOut", repeat: reduced ? 0 : Infinity, repeatDelay: reduced ? 0 : .35 }}
    style={{ transformBox: "fill-box", transformOrigin: origin }}>{children}</motion.g>;
}

type MascotReaction = "rest" | "wave" | "ready" | "curious" | "think" | "recall" |
  "unsure" | "focus" | "determined" | "flex" | "point" | "explain" | "encourage" |
  "cheer" | "relieved" | "patient";

type ReactionConfig = { body: Track; bounce: Track; left: Track; right: Track; look: Track };
const reactions: Record<MascotReaction, ReactionConfig> = {
  rest:       { body: [0, -2, 0], bounce: 0, left: 0, right: 0, look: 0 },
  wave:       { body: [0, -3, 0], bounce: [0, -3, 0], left: 0, right: [0, -22, 12, -20, 10, 0], look: 0 },
  ready:      { body: [0, 4, 0], bounce: [0, 2, 0], left: [0, -12], right: [0, 12], look: 0 },
  curious:    { body: [0, -7, -5], bounce: 0, left: 0, right: [0, -18], look: [0, 3] },
  think:      { body: [0, 6, 4], bounce: 0, left: [0, -8], right: [0, -12], look: [0, 4, 4] },
  recall:     { body: [0, -4, 0], bounce: [0, -2, 0], left: 0, right: [0, -24, -10], look: [0, -3, 0] },
  unsure:     { body: [0, -5, 5, -3], bounce: 0, left: [0, 16, 6], right: [0, -16, -6], look: [0, -4, 4, 0] },
  focus:      { body: [0, 6, 4], bounce: [0, -2], left: [0, -15], right: [0, 16], look: [0, 2] },
  determined: { body: [0, -4, 3, 0], bounce: [0, 3, -2, 0], left: [0, -12], right: [0, 12], look: [4, -4, 0] },
  flex:       { body: [0, -3, 0], bounce: [0, 2, -4, 0], left: [0, 26, 18], right: [0, -26, -18], look: 0 },
  point:      { body: [0, -4, -2], bounce: 0, left: [0, 8], right: [0, -12, -6], look: [0, 4] },
  explain:    { body: [0, -3, 3, 0], bounce: 0, left: [0, 12, 0], right: [0, 0, -18, -8], look: [0, -2, 2, 0] },
  encourage:  { body: [0, 4, 0], bounce: [0, 2, 0], left: [0, 8], right: [0, -8], look: 0 },
  cheer:      { body: [0, -4, 4, 0], bounce: [0, 3, -12, 0], left: [0, 28, 16], right: [0, -28, -16], look: 0 },
  relieved:   { body: [0, 3, 0], bounce: [-3, 1, 0], left: [10, 0], right: [-10, 0], look: 0 },
  patient:    { body: [0, -3, 0], bounce: 0, left: [0, -6], right: [0, 6], look: [0, 3, 0] },
};

/** One book mascot. Only its expression, posture and arms change. */
function GrxndMascot({ pose = "rest" }: { pose?: MascotReaction }) {
  const id = useId();
  const blue = `${id}-blue`, cover = `${id}-cover`;
  const p = reactions[pose];
  const thoughtful = ["think", "curious", "recall", "unsure", "patient"].includes(pose);
  const focused = ["focus", "determined", "flex"].includes(pose);
  const soft = ["encourage", "relieved", "patient"].includes(pose);
  return <g transform="translate(35 -20) scale(1.65)">
    <defs>
      <linearGradient id={cover} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#F3FAFF" /><stop offset="1" stopColor="#C5E3FC" /></linearGradient>
      <linearGradient id={blue} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#A5DAFF" /><stop offset=".5" stopColor="#72B8F7" /><stop offset="1" stopColor="#4389E5" /></linearGradient>
    </defs>
    <Action rotate={p.body} y={p.bounce} duration={1.2} origin="50% 95%">
      {/* Rotations are local to the shoulders, keeping the arms attached. */}
      <g transform="translate(44 108)"><Action rotate={p.left} duration={1.35}>
        <circle r="50" fill="none" opacity="0" />
        <path d="M0 0Q-19 5-24-14" stroke={`url(#${blue})`} strokeWidth="13" strokeLinecap="round" />
        <circle cx="-24" cy="-15" r="9" fill={`url(#${blue})`} />
        <path d="M-28-19Q-24-22-20-19" stroke="#D4EEFF" strokeWidth="2" strokeLinecap="round" opacity=".7" />
      </Action></g>
      <g transform="translate(110 108)"><Action rotate={p.right} duration={pose === "wave" ? 1.8 : 1.35}>
        <circle r="50" fill="none" opacity="0" />
        <path d="M0 0Q24-7 26-27" stroke={`url(#${blue})`} strokeWidth="13" strokeLinecap="round" />
        <circle cx="26" cy="-29" r="9" fill={`url(#${blue})`} />
        {pose === "point" && <path d="M29-32L35-41" stroke={`url(#${blue})`} strokeWidth="6" strokeLinecap="round" />}
        <path d="M22-34Q26-37 30-34" stroke="#D4EEFF" strokeWidth="2" strokeLinecap="round" opacity=".7" />
      </Action></g>
      <rect x="39" y="61" width="81" height="105" rx="17" fill="#4D94E9" />
      <rect x="46" y="142" width="68" height="17" rx="7" fill="#E7F2FD" />
      <path d="M51 148H109M51 153H107" stroke="#C5DAEF" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="45" y="53" width="72" height="94" rx="14" fill={`url(#${cover})`} stroke="#AFD4F6" strokeWidth="1.2" />
      <path d="M53 53H58V146H53Q42 146 43 157Q34 151 34 139V70Q34 56 53 53Z" fill={`url(#${blue})`} />
      <path d="M37 79Q45 73 55 74M37 124Q45 118 55 119" stroke="#BAE4FF" strokeWidth="8" strokeLinecap="round" />
      <path d="M69 147H84V173L77 168L69 173Z" fill="#74B7F4" stroke="#5799E0" strokeLinejoin="round" />
      <path d="M65 61H100Q109 61 109 68" stroke="white" strokeOpacity=".8" strokeWidth="3" strokeLinecap="round" />
      <Action x={p.look} duration={1.2}>
        {thoughtful || focused ? <g>
          <ellipse cx="70" cy="96" rx="3" ry={focused ? 4 : 5} fill="#285A9A" />
          <ellipse cx="99" cy="94" rx="3" ry={focused ? 4 : 5} fill="#285A9A" />
          <path d={focused ? "M65 86L75 89M94 87L104 84" : pose === "unsure" ? "M65 86Q70 82 75 86M94 84Q99 81 104 84" : "M65 86H75M94 83Q99 79 104 83"} stroke="#285A9A" strokeWidth="2.4" strokeLinecap="round" />
        </g> : <path d="M63 98Q69 86 77 95M90 94Q97 83 104 92" stroke="#285A9A" strokeWidth="4.5" strokeLinecap="round" />}
        <ellipse cx="64" cy="107" rx="7" ry="5" fill="#9DCDF4" opacity=".8" />
        <ellipse cx="104" cy="104" rx="7" ry="5" fill="#9DCDF4" opacity=".8" />
        {pose === "unsure" ? <path d="M79 115Q85 111 92 114" stroke="#285A9A" strokeWidth="2.8" strokeLinecap="round" />
          : thoughtful || soft || focused ? <path d={pose === "think" ? "M80 114Q86 117 92 111" : "M76 110Q85 119 94 108"} stroke="#285A9A" strokeWidth="3" strokeLinecap="round" />
          : <g><path d="M75 106Q85 110 97 103Q98 124 87 125Q77 123 75 106Z" fill="#285A9A" /><path d="M81 120Q88 112 95 118Q89 129 81 120Z" fill="#7ABCF6" /></g>}
      </Action>
      {pose === "flex" && <g stroke="#D4EEFF" strokeWidth="5" strokeLinecap="round"><path d="M33 105L42 102M112 101L120 97" /></g>}
    </Action>
  </g>;
}

type CueKind = "book" | "dumbbell" | "question" | "bulb" | "pencil" | "tick" | "heart" | "calendar" | "timer" | "target" | "quiz" | "steps" | "blank" | "id" | "arrow" | "sparkle";
function CueIcon({ kind }: { kind: CueKind }) {
  const ink = { stroke: "#5287B5", strokeWidth: 2.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (kind) {
    case "dumbbell": return <g transform="rotate(-20 16 16)" {...ink}><path d="M7 16H25" strokeWidth="4" /><rect x="2" y="7" width="6" height="18" rx="2" fill="#A5DAFF" /><rect x="24" y="7" width="6" height="18" rx="2" fill="#A5DAFF" /><path d="M0 12V20M32 12V20" /></g>;
    case "question": return <g {...ink}><path d="M9 10C9 0 25 0 25 10C25 16 17 16 17 22" /><circle cx="17" cy="29" r="1.8" fill="#5287B5" stroke="none" /></g>;
    case "bulb": return <g {...ink}><path d="M10 22C10 17 5 15 5 10A11 11 0 0 1 27 10C27 15 22 17 22 22Z" fill="#F7DEA0" /><path d="M11 26H21M13 30H19M16 22V14" /></g>;
    case "pencil": return <g transform="rotate(30 16 16)" {...ink}><rect x="12" y="1" width="8" height="23" rx="2" fill="#F3CF7A" /><path d="M12 24L16 32L20 24Z" fill="#E6C397" /><path d="M12 6H20" /></g>;
    case "tick": return <g><circle cx="16" cy="16" r="15" fill="#D8F0E4" /><path d="M8 16L14 22L25 10" stroke="#479A78" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></g>;
    case "heart": return <path d="M16 28C8 22 1 17 2 10C3 2 13 1 16 8C19 1 29 2 30 10C31 17 24 22 16 28Z" fill="#EFB5CC" />;
    case "calendar": return <g {...ink}><rect x="2" y="5" width="28" height="26" rx="5" fill="#E4F2FD" /><path d="M2 13H30M9 2V8M23 2V8M9 20H11M21 20H23M9 26H11" /></g>;
    case "timer": return <g {...ink}><circle cx="16" cy="18" r="12" fill="#E4F2FD" /><path d="M12 2H20M16 6V3M16 10V18L21 21" /></g>;
    case "target": return <g {...ink}><circle cx="16" cy="16" r="13" fill="#F9E7B6" /><circle cx="16" cy="16" r="7" /><path d="M16 16L29 3M23 3H29V9" /></g>;
    case "quiz": return <g {...ink}><rect x="3" y="1" width="26" height="30" rx="5" fill="#E4F2FD" /><path d="M9 9H22M9 16H22M9 23L12 26L18 20" /></g>;
    case "steps": return <g {...ink}><path d="M2 28H11V20H20V12H29V4" /><path d="M5 12L20 2M14 2H20V8" /></g>;
    case "blank": return <g {...ink}><path d="M1 9H8M24 9H31M4 27H28" /><rect x="11" y="3" width="10" height="12" rx="3" fill="#A7DEC3" /></g>;
    case "id": return <g {...ink}><rect x="1" y="5" width="30" height="23" rx="4" fill="#E4F2FD" /><circle cx="10" cy="13" r="3" /><path d="M5 23Q10 16 15 23M20 12H26M20 19H26" /></g>;
    case "arrow": return <path d="M3 16H28M20 7L29 16L20 25" {...ink} />;
    case "sparkle": return <path d="M16 0Q18 13 32 16Q18 19 16 32Q14 19 0 16Q14 13 16 0Z" fill="#A5DAFF" />;
    default: return <g {...ink}><path d="M16 7Q8 1 1 5V28Q8 24 16 30Q24 24 31 28V5Q24 1 16 7ZM16 7V30" fill="#E4F2FD" /><path d="M6 11L11 12M21 12L26 11" /></g>;
  }
}


function Loader({ size = 240, className, pose, cue }: LoaderProps & {pose: MascotReaction; cue: CueKind}) {
  return <svg width={size} height={size * 280 / 320} viewBox="0 0 320 280" fill="none"
    xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" className={className}
    style={{ display: "block", width: size, maxWidth: "100%", height: "auto" }}>
    <ellipse cx="164" cy="269" rx="56" ry="4" fill="#285A9A" opacity=".08" />
    <GrxndMascot pose={pose} />
    <g transform="translate(263 38)">
      <Action y={[0,-5,0]} scale={[1,1.08,1]} rotate={cue === "dumbbell" ? [0,-12,0] : 0} duration={2.4}>
        {cue === "timer" ? <LoopingTimer /> : <CueIcon kind={cue} />}
      </Action>
    </g>
  </svg>;
}
function LoopingTimer() {
  const reduced = useReducedMotion();
  return <g stroke="#5287B5" strokeWidth="2.4" strokeLinecap="round">
    <circle cx="16" cy="18" r="12" fill="#E4F2FD" />
    <path d="M12 2H20M16 6V3" />
    <g transform="translate(16 18)">
      <motion.g initial={false} animate={{rotate: reduced ? 45 : 360}}
        transition={{duration: reduced ? 0 : 4, repeat: reduced ? 0 : Infinity, ease:"linear"}}
        style={{transformBox:"fill-box",transformOrigin:"50% 50%"}}>
        <circle r="12" stroke="none" fill="none" />
        <path d="M0 2V-8" />
      </motion.g>
    </g>
    <circle cx="16" cy="18" r="1.5" fill="#5287B5" />
  </g>;
}

export function SubjectLoader(props: LoaderProps) {
  return <Loader {...props} pose="curious" cue="book" />;
}

export function TopicLoader(props: LoaderProps) {
  return <Loader {...props} pose="point" cue="quiz" />;
}

export function WeekLoader(props: LoaderProps) {
  return <Loader {...props} pose="ready" cue="calendar" />;
}

export function TimerLoader(props: LoaderProps) {
  return <Loader {...props} pose="patient" cue="timer" />;
}

export function StartingLoader(props: LoaderProps) {
  return <Loader {...props} pose="unsure" cue="question" />;
}

export function RecallLoader(props: LoaderProps) {
  return <Loader {...props} pose="recall" cue="bulb" />;
}

export function ApplicationLoader(props: LoaderProps) {
  return <Loader {...props} pose="think" cue="pencil" />;
}

export function ProcrastinationLoader(props: LoaderProps) {
  return <Loader {...props} pose="determined" cue="timer" />;
}

export function ChallengeLoader(props: LoaderProps) {
  return <Loader {...props} pose="flex" cue="dumbbell" />;
}

export function ExploringLoader(props: LoaderProps) {
  return <Loader {...props} pose="explain" cue="book" />;
}

export function FeedbackLoader(props: LoaderProps) {
  return <Loader {...props} pose="cheer" cue="tick" />;
}

export function TryAgainLoader(props: LoaderProps) {
  return <Loader {...props} pose="encourage" cue="heart" />;
}

export function AfterHintLoader(props: LoaderProps) {
  return <Loader {...props} pose="relieved" cue="bulb" />;
}

export function WalkthroughCompleteLoader(props: LoaderProps) {
  return <Loader {...props} pose="ready" cue="tick" />;
}

export function NextLoader(props: LoaderProps) {
  return <Loader {...props} pose="wave" cue="arrow" />;
}

export function AssessmentLoader(props: LoaderProps) {
  return <Loader {...props} pose="focus" cue="quiz" />;
}

export function StudentLoader(props: LoaderProps) {
  return <Loader {...props} pose="wave" cue="id" />;
}

export function WelcomeLoader(props: LoaderProps) {
  return <Loader {...props} pose="wave" cue="sparkle" />;
}