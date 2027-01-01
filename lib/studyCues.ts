// The little pictures that float beside Grxnd's book in onboarding, one for each question.
// They're plain numbers so the app and the website draw exactly the same thing. Keep this file
// the same in both (src/lib/studyCues.ts in the app, lib/studyCues.ts on the website).

/** One drawn line or shape on a 40 by 40 square. */
export type CueShape = { d: string; fill?: string; stroke?: string; w?: number };

/** Steps of a movement that repeats: each list has one value for every time in `at` (0 to 1). */
export type CueMove = {
  ms: number; at: number[]; linear?: boolean;
  x?: number[]; y?: number[]; rotate?: number[]; scale?: number[]; scaleX?: number[]; scaleY?: number[]; opacity?: number[];
};

/** Shapes that move together. `origin` is the point they turn and grow from. */
export type CueLayer = { shapes: CueShape[]; origin?: [number, number]; move?: CueMove };

export type Cue = { key: string; face: string; edge: string; ink?: string; text?: string; layers?: CueLayer[] };

const blue = { face: "#4a7dff", edge: "#2a55d0" };
const yellow = { face: "#ffca44", edge: "#e09b14", ink: "#4d3200" };
const orange = { face: "#ff8a2b", edge: "#d65f06" };
const green = { face: "#35c98b", edge: "#1a9a64" };
const pink = { face: "#ff6b93", edge: "#d63d69" };
const purple = { face: "#8a6bff", edge: "#6443d9" };

const W = "#fff", GOLD = "#ffd34d", PALE = "#e6ebff";
const circle = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
const box = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
/** Pops in at `from`, stays, then goes just before the loop starts again. */
const popAt = (from: number, ms: number): CueMove => ({ ms, at: [0, from, from + 0.07, from + 0.12, 0.93, 1], scale: [0, 0, 1.25, 1, 1, 0] });

const sparkle: Cue = { key: "sparkle", ...blue, layers: [
  { shapes: [{ d: "M18 6Q20 20 34 22Q20 24 18 38Q16 24 2 22Q16 20 18 6Z", fill: W }], origin: [18, 22], move: { ms: 2600, at: [0, 0.5, 1], scale: [0.86, 1.06, 0.86], rotate: [-8, 8, -8] } },
  { shapes: [{ d: "M32 2q.8 5.4 6 6q-5.200 .6-6 6q-.8-5.4-6-6q5.200-.6 6-6Z", fill: GOLD }], origin: [32, 8], move: { ms: 1300, at: [0, 0.5, 1], scale: [1, 0.35, 1], rotate: [0, 45, 90] } },
] };

const card: Cue = { key: "card", ...blue, layers: [
  { shapes: [{ d: box(3, 8, 34, 25, 5), fill: W }, { d: circle(13, 17.5, 3.6), fill: "#4a7dff" }, { d: "M6.500 28Q7 22.500 13 22.500T19.500 28Z", fill: "#4a7dff" }] },
  { shapes: [{ d: "M24 16H32", stroke: "#9db6ff", w: 3 }], origin: [22.5, 16], move: { ms: 2800, at: [0, 0.12, 0.28, 0.9, 1], scaleX: [0, 0, 1, 1, 0] } },
  { shapes: [{ d: "M24 23H30", stroke: "#9db6ff", w: 3 }], origin: [22.5, 23], move: { ms: 2800, at: [0, 0.28, 0.42, 0.9, 1], scaleX: [0, 0, 1, 1, 0] } },
] };

const cap: Cue = { key: "cap", ...purple, layers: [
  { shapes: [{ d: "M10 19V28Q20 36 30 28V19Z", fill: "#dcd3ff" }, { d: "M20 6L38 15L20 24L2 15Z", fill: W }] },
  { shapes: [{ d: "M34.500 16.500V27", stroke: GOLD, w: 2.6 }, { d: circle(34.5, 29, 2.8), fill: GOLD }], origin: [34.5, 16], move: { ms: 1500, at: [0, 0.5, 1], rotate: [-16, 20, -16] } },
] };

const book: Cue = { key: "book", ...orange, layers: [
  { shapes: [{ d: "M20 11Q12 5 3 8V32Q12 29 20 35Z", fill: W }, { d: "M20 11Q28 5 37 8V32Q28 29 20 35Z", fill: "#ffe9d6" }, { d: "M8 14Q12 13 15.500 15M8 20Q12 19 15.500 21", stroke: "#ffc08d", w: 2.4 }] },
  { shapes: [{ d: "M20 11Q28 5 37 8V32Q28 29 20 35Z", fill: W }], origin: [20, 20], move: { ms: 1900, at: [0, 0.2, 0.7, 1], scaleX: [1, 1, -1, -1], opacity: [1, 1, 1, 0] } },
] };

const steps: Cue = { key: "steps", ...green, layers: [
  ...[[4, 27, 9], [15.5, 20, 16], [27, 13, 23]].map(([x, y, h], i): CueLayer => ({
    shapes: [{ d: box(x, y, 9, h, 2), fill: W }], origin: [x, 36],
    move: { ms: 2600, at: [0, 0.04 + i * 0.1, 0.18 + i * 0.1, 0.92, 1], scaleY: [0.2, 0.2, 1, 1, 0.2] },
  })),
  { shapes: [{ d: circle(0, 0, 4), fill: GOLD }], origin: [0, 0], move: {
    ms: 2600, at: [0, 0.2, 0.3, 0.4, 0.5, 0.6, 0.9, 1],
    x: [8.5, 8.5, 14, 20, 26, 31.5, 31.5, 31.5], y: [22, 22, 10, 15, 3, 8, 8, 8], opacity: [0, 1, 1, 1, 1, 1, 1, 0],
  } },
] };

const paper: Cue = { key: "paper", ...blue, layers: [
  { shapes: [{ d: box(6, 3, 28, 34, 5), fill: W }, { d: "M20 11H28M20 20H28M20 29H28", stroke: "#b9caff", w: 3 }] },
  ...[11, 20, 29].map((y, i): CueLayer => ({ shapes: [{ d: `M10.500 ${y}l2.300 2.300l4-4.600`, stroke: "#1a9a64", w: 2.8 }], origin: [13.5, y], move: popAt(0.1 + i * 0.16, 2700) })),
] };

const target: Cue = { key: "target", ...pink, layers: [
  { shapes: [{ d: circle(18, 22, 16), fill: W }, { d: circle(18, 22, 10.5), fill: "#ff8fae" }, { d: circle(18, 22, 5), fill: W }], origin: [18, 22], move: { ms: 2400, at: [0, 0.26, 0.31, 0.38, 1], scale: [1, 1, 0.92, 1, 1] } },
  { shapes: [{ d: "M18 22L32 8", stroke: "#4d2b6b", w: 2.8 }, { d: "M31 9L30.500 4L35 0L36 4L40 5L36 9.500Z", fill: GOLD }], origin: [18, 22], move: { ms: 2400, at: [0, 0.1, 0.26, 0.31, 0.36, 0.9, 1], x: [16, 16, 0, 0, 0, 0, 0], y: [-16, -16, 0, 0, 0, 0, 0], rotate: [0, 0, 0, -7, 4, 0, 0], opacity: [0, 0, 1, 1, 1, 1, 0] } },
] };

const heart: Cue = { key: "heart", ...pink, layers: [
  { shapes: [{ d: "M20 35C10 28 2 22 3 13C4 3 16 2 20 11C24 2 36 3 37 13C38 22 30 28 20 35Z", fill: W }, { d: "M9 14Q9.500 9.500 13.500 9", stroke: "#ffb3c8", w: 2.8 }], origin: [20, 20], move: { ms: 1300, at: [0, 0.14, 0.28, 0.42, 0.6, 1], scale: [0.92, 1.1, 0.96, 1.1, 0.92, 0.92] } },
] };

const question: Cue = { key: "question", ...yellow, layers: [
  { shapes: [{ d: "M11 13C11 1 29 1 29 13C29 20 20 19 20 27", stroke: W, w: 6 }], origin: [20, 27], move: { ms: 2000, at: [0, 0.25, 0.5, 0.75, 1], rotate: [-9, 9, -9, 9, -9] } },
  { shapes: [{ d: circle(20, 35.5, 3.6), fill: W }], origin: [20, 36], move: { ms: 1000, at: [0, 0.4, 0.5, 1], y: [0, -3, -3, 0] } },
] };

const dumbbell: Cue = { key: "dumbbell", ...orange, layers: [
  { shapes: [{ d: "M8 20H32", stroke: "#ffe0c4", w: 5 }, { d: box(6, 8, 7.5, 24, 3), fill: W }, { d: box(26.5, 8, 7.5, 24, 3), fill: W }, { d: box(1, 13, 5, 14, 2), fill: "#ffe0c4" }, { d: box(34, 13, 5, 14, 2), fill: "#ffe0c4" }], origin: [20, 20], move: { ms: 1500, at: [0, 0.4, 0.55, 1], y: [5, -5, -5, 5], rotate: [-16, -3, -9, -16] } },
] };

/** Shows as many dots as they've picked days. */
const calendar = (days: number): Cue => ({ key: "calendar", ...blue, layers: [
  { shapes: [{ d: box(3, 6, 34, 31, 6), fill: W }, { d: "M3 16V12A6 6 0 0 1 9 6H31A6 6 0 0 1 37 12V16Z", fill: "#ff6b93" }, { d: "M12 3V9M28 3V9", stroke: "#2a55d0", w: 3.2 }] },
  ...Array.from({ length: 7 }, (_, i): CueLayer => {
    const x = 9 + (i % 4) * 7.35, y = i < 4 ? 22.5 : 30.5;
    if (days) return { shapes: [{ d: circle(x, y, 2.7), fill: i < days ? "#1121ff" : "#dbe3ff" }] };
    return { shapes: [{ d: circle(x, y, 2.7), fill: "#9db6ff" }], origin: [x, y], move: { ms: 2800, at: [0, 0.06 + i * 0.07, 0.12 + i * 0.07, 0.2 + i * 0.07, 1], scale: [1, 1, 1.5, 1, 1] } };
  }),
] });

const timer: Cue = { key: "timer", ...green, layers: [
  { shapes: [{ d: "M15 3H25M20 3V8M32 10L34.500 7.500", stroke: "#d6f7e8", w: 3.4 }, { d: circle(20, 23, 15), fill: W }, { d: "M20 12V13.500M31 23H29.500M20 34V32.500M9 23H10.500", stroke: "#b5e6d0", w: 2.4 }] },
  { shapes: [{ d: "M20 24V14.500", stroke: "#1a9a64", w: 3.2 }], origin: [20, 23], move: { ms: 3200, at: [0, 1], linear: true, rotate: [0, 360] } },
  { shapes: [{ d: circle(20, 23, 2.6), fill: "#1a9a64" }] },
] };

const rocket: Cue = { key: "rocket", ...purple, layers: [
  { shapes: [{ d: "M15 30Q20 46 25 30Z", fill: GOLD }], origin: [20, 30], move: { ms: 420, at: [0, 0.5, 1], scaleY: [0.65, 1.1, 0.65], y: [0, -1.5, 0] } },
  { shapes: [{ d: "M12 19L5 28V33L13 29ZM28 19L35 28V33L27 29Z", fill: "#ff8fae" }, { d: "M20 1Q30 9 29 21L27 31H13L11 21Q10 9 20 1Z", fill: W }, { d: circle(20, 16, 4.2), fill: "#8a6bff" }], origin: [20, 20], move: { ms: 840, at: [0, 0.5, 1], y: [0, -1.5, 0] } },
] };

const bulb: Cue = { key: "bulb", ...yellow, layers: [
  { shapes: [{ d: "M20 1V4M5 7L7.500 9.500M35 7L32.500 9.500M0 21H3.500M40 21H36.500", stroke: W, w: 3 }], origin: [20, 20], move: { ms: 1600, at: [0, 0.5, 1], opacity: [0.15, 1, 0.15], scale: [0.86, 1, 0.86] } },
  { shapes: [{ d: "M14 30C14 25 8.500 24 8.500 18A11.500 11.500 0 0 1 31.500 18C31.500 24 26 25 26 30Z", fill: W }, { d: "M17 21L20 24L23 21M20 24V30", stroke: "#ffca44", w: 2.4 }, { d: "M15.500 34.500H24.500M18 38.500H22", stroke: "#b97a00", w: 2.8 }] },
] };

const tick: Cue = { key: "tick", ...green, layers: [
  { shapes: [{ d: circle(20, 20, 17), fill: W }], origin: [20, 20], move: { ms: 2000, at: [0, 0.3, 0.4, 1], scale: [0.95, 1.04, 0.95, 0.95] } },
  { shapes: [{ d: "M11.500 20.500L17.500 26.500L29 14", stroke: "#1a9a64", w: 5 }], origin: [20, 21], move: { ms: 2000, at: [0, 0.3, 0.45, 1], scale: [0.9, 1.15, 0.9, 0.9], rotate: [0, -8, 0, 0] } },
] };

const pencil: Cue = { key: "pencil", ...green, layers: [
  { shapes: [{ d: "M6 35H30", stroke: "#a9e8cd", w: 3.4 }], origin: [4, 35], move: { ms: 2000, at: [0, 0.6, 0.9, 1], scaleX: [0.05, 1, 1, 0.05] } },
  { shapes: [{ d: "M7 33L10 23L28 5L35 12L17 30Z", fill: W }, { d: "M28 5L35 12L31 16L24 9Z", fill: "#ff8fae" }, { d: "M7 33L8.500 28L12 31.500Z", fill: "#1f5d43" }], origin: [7, 33], move: { ms: 2000, at: [0, 0.15, 0.3, 0.45, 0.6, 0.9, 1], x: [-4, 2, 8, 14, 20, 20, -4], y: [0, -2, 0, -2, 0, -3, 0], rotate: [0, 6, -3, 6, 0, 4, 0], scale: [0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8] } },
] };

const lens: Cue = { key: "lens", ...purple, layers: [
  { shapes: [{ d: "M5 11H26M5 20H20M5 29H27", stroke: "#c6b8ff", w: 3.4 }] },
  { shapes: [{ d: "M28 27L35 34", stroke: GOLD, w: 5.5 }, { d: circle(21, 20, 10), fill: PALE, stroke: W, w: 4 }], origin: [20, 20], move: { ms: 2800, at: [0, 0.25, 0.5, 0.75, 1], x: [-5, 1, 4, -1, -5], y: [-3, -6, 1, 3, -3] } },
] };

const text = (value: string, look: typeof blue): Cue => ({ key: `text-${value}`, ...look, text: value });

export const cues = { sparkle, card, cap, book, steps, paper, target, heart, question, dumbbell, calendar, timer, rocket, bulb, tick, pencil, lens, text, looks: { blue, yellow, orange, green, pink, purple } };
