/**
 * Black-line schematic symbols for React. All artwork uses a 100 × 100 local grid.
 * Standalone: <Capacitor size={64} title="C1, 100 nF" />
 * Nested SVG: <CircuitSymbol kind="npn" x={120} y={32} size={80} />
 * Wire endpoint: getCircuitPins({kind: "npn"}, {x: 120, y: 32, size: 80}).B
 * x/y mean the top-left of the square, even after rotation. Positive angles turn clockwise.
 * Pass numeric sizes in schematic coordinates; CSS size strings are also supported on icons.
 * Geometry references (paths drawn specifically for this component set):
 * https://learn.sparkfun.com/tutorials/how-to-read-a-schematic/all
 * https://electronicsclub.info/circuitsymbols.htm
 * https://ljcreate.com/wp-content/uploads/2021/11/electronicCircuitSymbolsPosterUk.pdf
 */
import { MonaSansFont } from "@/app/fonts";
import * as React from "react";

export type Rotation = 0 | 90 | 180 | 270;
export type Direction = "left" | "up" | "right" | "down";
export type CircuitPin = Readonly<{ x: number; y: number; direction: Direction }>;
export type CircuitPins = Readonly<Record<string, CircuitPin>>;

const left = (y = 50): CircuitPin => ({ x: 0, y, direction: "left" });
const right = (y = 50): CircuitPin => ({ x: 100, y, direction: "right" });
const top = (x = 50): CircuitPin => ({ x, y: 0, direction: "up" });
const bottom = (x = 50): CircuitPin => ({ x, y: 100, direction: "down" });

type Drawing = { pins: CircuitPins; body: React.ReactNode };
const axial = { "1": left(), "2": right() };
const diodePins = { A: left(), K: right() };
const bjtPins = { B: left(), C: top(72), E: bottom(72) };
const fetPins = { G: left(), D: top(72), S: bottom(72) };
const audioPins = { "1": left(40), "2": left(60) };

// Arrow tip is exactly (x,y); zero degrees points right. No shared SVG marker IDs.
function ArrowTip({ x, y, angle, length = 7 }: {
  x: number; y: number; angle: number; length?: number;
}) {
  return <path transform={`translate(${x} ${y}) rotate(${angle})`}
    d={`M0 0 L${-length} ${-length * 0.48} V${length * 0.48} Z`}
    fill="currentColor" stroke="none" />;
}

const zigzag = "M0 50 H24 L28 40 L36 60 L44 40 L52 60 L60 40 L68 60 L72 50 H100";
const diodeBody = <path d="M0 50 H35 M35 35 L62 50 L35 65 Z M62 34 V66 M62 50 H100" />;
const transistorBody = <path d="M0 50 H39 M39 29 V71 M39 42 L72 21 V0 M39 58 L72 79 V100" />;

function mosfet(channel: "n" | "p"): Drawing {
   // Enhancement-mode, broken channel; bulk internally tied to source.
   return { pins: fetPins, body: <>
      <path d="M0 50 H34 M34 31 V69 M42 26 V38 M42 44 V56 M42 62 V74
         M42 32 H72 V0 M42 68 H72 V100 M42 50 H72 V68" />
      <circle cx="72" cy="68" r="2.2" fill="currentColor" />
      <ArrowTip x={channel === "n" ? 46 : 66} y={50} angle={channel === "n" ? 180 : 0} length={9} />
   </> };
}

const fixed = {
   ac_source: {
      pins: axial,
      body: <>
         <path d="M0 50 H29 M71 50 H100" /><circle cx="50" cy="50" r="21" />
         <path d="M36 50 C41 37 45 37 50 50 S59 63 64 50" />
      </>
   },
   dc_source: {
      pins: { "+": left(), "-": right() },
      body: <>
         <path d="M0 50 H29 M71 50 H100" /><circle cx="50" cy="50" r="21" />
         <path d="M36 50 H46 M41 45 V55 M55 50 H65" />
      </>
   },
   resistor: {
      pins: axial,
      body: <path d={zigzag} />
   },
   resistor_iec: {
      pins: axial,
      body: <path d="M0 50 H24 M24 42 H76 V58 H24 Z M76 50 H100" />
   },
   capacitor: {
      pins: axial, body: <path d="M0 50 H45 M45 30 V70 M55 30 V70 M55 50 H100" /> },
   inductor: {
      pins: axial, body: <path d="M0 50 H18 a8 10 0 0 1 16 0
      a8 10 0 0 1 16 0 a8 10 0 0 1 16 0 a8 10 0 0 1 16 0 H100" /> },
   diode: {
      pins: diodePins, body: diodeBody },
   led: {
      pins: diodePins, body: <>
      {diodeBody}<path d="M49 33 L61 21 M60 36 L72 24" />
      <ArrowTip x={61} y={21} angle={-45} /><ArrowTip x={72} y={24} angle={-45} />
   </> },
   ldr: {
      pins: axial, body: <>
      <circle cx="50" cy="50" r="24" />
      <path d="M0 50 H34 L37 43 L42 57 L47 43 L52 57 L57 43 L62 57 L65 50 H100
         M18 15 L33 30 M29 11 L44 26" />
      <ArrowTip x={33} y={30} angle={45} /><ArrowTip x={44} y={26} angle={45} />
   </> },
   npn: { pins: bjtPins, body: <>{transistorBody}<ArrowTip x={67} y={75.82} angle={32.47} length={11} /></> },
   pnp: { pins: bjtPins, body: <>{transistorBody}<ArrowTip x={44} y={61.18} angle={212.47} length={11} /></> },
   nmos: mosfet("n"),
   pmos: mosfet("p"),
   speaker: { pins: audioPins, body: <path d="M0 40 H30 M0 60 H30
      M30 35 H45 V65 H30 Z M45 35 L73 18 V82 L45 65" /> },
   microphone: { pins: audioPins, body: <>
      <path d="M0 40 H31.67 M0 60 H31.67 M72 32 V68" />
      <circle cx="50" cy="50" r="21" />
   </> },
   lamp: { pins: axial, body: <>
      <path d="M0 50 H30 M70 50 H100 M35.86 35.86 L64.14 64.14 M35.86 64.14 L64.14 35.86" />
      <circle cx="50" cy="50" r="20" />
   </> },
   fuse: { pins: axial, body: <path d="M0 50 H100 M27 42 H73 V58 H27 Z" /> },
   variable_resistor: { pins: axial, body: <>
      <path d={zigzag} /><path d="M31 73 L69 27" /><ArrowTip x={69} y={27} angle={-50.44} length={9} />
   </> },
   potentiometer: { pins: { "1": left(), "2": top(), "3": right() }, body: <>
      <path d={zigzag} /><path d="M50 0 V55" /><ArrowTip x={50} y={55} angle={90} length={9} />
   </> },
} satisfies Record<string, Drawing>;

export type ICPin = Readonly<{ id: string; label?: string }>;
export type ICOptions = {
   leftPins?: readonly ICPin[];
   rightPins?: readonly ICPin[];
   chipLabel?: string;
};
export type SymbolSpec =
   | { kind: keyof typeof fixed }
   | { kind: "switch"; closed?: boolean }
   | { kind: "push_button"; pressed?: boolean; normallyClosed?: boolean }
   | { kind: "op_amp"; showPowerPins?: boolean }
   | ({ kind: "ic" } & ICOptions);
export type SymbolKind = SymbolSpec["kind"];

function contacts(): React.ReactNode {
   return <>
      <path d="M0 50 H32 M68 50 H100" />
      <circle cx="35" cy="50" r="3" /><circle cx="65" cy="50" r="3" />
   </>;
}

function opAmp(power: boolean): Drawing {
   return {
      pins: { "+": left(37), "-": left(63), out: right(),
         ...(power ? { "V+": top(49), "V-": bottom(49) } : {}) },
      body: <>
         <path d="M0 37 H27 M0 63 H27 M27 18 L79 50 L27 82 Z M79 50 H100
         M32 37 H40 M36 33 V41 M32 63 H40" />
         {power && <path d="M49 0 V31.54 M49 68.46 V100" />}
      </>,
   };
}

const defaultLeft: ICPin[] = ["1", "2", "3", "4"].map(id => ({ id }));
const defaultRight: ICPin[] = ["8", "7", "6", "5"].map(id => ({ id }));

// Lists are in visual top-to-bottom order on BOTH sides. IDs are netlist keys.
// A compact block supports up to 12 pins per side. Use shorter labels at icon size.
function integratedCircuit({ leftPins = defaultLeft, rightPins = defaultRight, chipLabel }: ICOptions): Drawing {
   const pins: Record<string, CircuitPin> = Object.create(null);
   const rows: React.ReactNode[] = [];
   for (const [side, list] of [["left", leftPins], ["right", rightPins]] as const) {
      if (list.length > 12) throw new RangeError("IC supports up to 12 pins per side.");
      list.forEach(({ id, label = id }, index) => {
         if (!id.trim() || id in pins) throw new Error("IC pin IDs must be nonempty and unique: " + id);
         const y = 14 + (index + 0.5) * 72 / list.length;
         const onLeft = side === "left";
         pins[id] = onLeft ? left(y) : right(y);
         rows.push(<g key={id}>
         <path d={onLeft ? `M0 ${y} H18` : `M82 ${y} H100`} />
         <text fill="currentColor" stroke="none" x={onLeft ? 20 : 80} y={y} textAnchor={onLeft ? "start" : "end"}
            dominantBaseline="central" fontSize={Math.min(6, 48 / list.length)}
            textLength={label.length > 6 ? 27 : undefined} lengthAdjust="spacingAndGlyphs">{label}</text>
         </g>);
      });
   }

   return { pins, body: <>
      <rect x="18" y="10" width="64" height="80" />
      {rows}
      {chipLabel && <text fill="currentColor" stroke="none" x="50" y="7" textAnchor="middle" fontSize="6"
         textLength={chipLabel.length > 16 ? 64 : undefined} lengthAdjust="spacingAndGlyphs">{chipLabel}</text>}
   </> };
}

function drawing(spec: SymbolSpec): Drawing {
   switch (spec.kind) {
      case "ic": return integratedCircuit(spec);
      case "op_amp": return opAmp(spec.showPowerPins ?? false);
      case "switch": return { pins: axial, body: <>
         {contacts()}<path d={spec.closed ? "M38 50 H62" : "M37 48 L62 30"} />
      </> };
      case "push_button": {
         const closed = Boolean(spec.normallyClosed) !== Boolean(spec.pressed);
         // Normally closed uses the underside of the contacts: pressing moves the bridge down.
         const y = spec.normallyClosed ? (closed ? 53 : 64) : (closed ? 47 : 36);
         return { pins: axial, body: <>
         {contacts()}<path d={`M32 ${y} H68 M50 ${y} v-17 m-7 0 h14`} />
         </> };
      }
      default: return fixed[spec.kind];
   }
}

export const circuitKinds: readonly SymbolKind[] = [
   ...(Object.keys(fixed) as (keyof typeof fixed)[]), "switch", "push_button", "op_amp", "ic",
];

export function isSymbolKind(value: unknown): value is SymbolKind {
   return typeof value === "string" && circuitKinds.includes(value as SymbolKind);
}

export type SymbolPlacement = { x?: number; y?: number; size?: number; rotation?: Rotation };
const directions: Direction[] = ["right", "down", "left", "up"];

/** Returns endpoints and outward wire directions in the parent SVG's user units.
 * Use the same spec, x/y, square size and rotation as the rendered component.
 * If you transform a surrounding SVG group, place its wires in that same group.
 */
export function getCircuitPins(spec: SymbolSpec, placement: SymbolPlacement = {}): CircuitPins {
   const { x = 0, y = 0, size = 100, rotation = 0 } = placement;
   const result: Record<string, CircuitPin> = Object.create(null);
   for (const [name, pin] of Object.entries(drawing(spec).pins)) {
      let px = pin.x;
      let py = pin.y;
      for (let angle = 0; angle < rotation; angle += 90) [px, py] = [100 - py, px];
      result[name] = {
         x: x + px * size / 100, y: y + py * size / 100,
         direction: directions[(directions.indexOf(pin.direction) + rotation / 90) % 4]!,
      };
   }
   return result;
}

export type SymbolStyleProps = Omit<React.ComponentPropsWithoutRef<"svg">,
   "viewBox" | "children" | "dangerouslySetInnerHTML" | "stroke" | "fill" | "strokeWidth" | "preserveAspectRatio"> & {
   size?: number | string;
   rotation?: Rotation;
   strokeWidth?: number;
   title?: string;
};
export type CircuitSymbolProps = SymbolSpec & SymbolStyleProps;

function svgStyleProps(props: CircuitSymbolProps): SymbolStyleProps {
   // Strip configuration before passing standard SVG attributes and events to the DOM.
   const { kind, ...rest } = props;
   switch (props.kind) {
      case "switch": { const { closed, ...svg } = rest as typeof props; return svg; }
      case "push_button": { const { pressed, normallyClosed, ...svg } = rest as typeof props; return svg; }
      case "op_amp": { const { showPowerPins, ...svg } = rest as typeof props; return svg; }
      case "ic": { const { leftPins, rightPins, chipLabel, ...svg } = rest as typeof props; return svg; }
      default: return rest;
   }
}

export const CircuitSymbol = React.forwardRef<SVGSVGElement, CircuitSymbolProps>(
   function CircuitSymbol(props, ref) {
      const {
         size = 100, width = size, height = size, color = "#000",
         strokeWidth = 2.4, rotation = 0, title, ...attrs
      } = svgStyleProps(props);
      const named = Boolean(title || attrs["aria-label"] || attrs["aria-labelledby"]);
      
      return <svg 
         xmlns="http://www.w3.org/2000/svg" width={width} height={height}
         viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" color={color}
         role={named ? "img" : undefined} aria-hidden={named ? undefined : true}
         aria-label={title} {...attrs} ref={ref}
      >
            {title && <title>{title}</title>}
            <g 
               transform={rotation ? `rotate(${rotation} 50 50)` : undefined}
               fill="none" stroke="currentColor" strokeWidth={strokeWidth}
               strokeLinecap="round" strokeLinejoin="round" fontFamily="Mona Sans"
            >
               {drawing(props).body}
            </g>
      </svg>;
   }
);

// Named components are interchangeable with <CircuitSymbol kind="..." />.
type OptionsFor<K extends SymbolKind> =
  K extends keyof typeof fixed ? object : Omit<Extract<SymbolSpec, { kind: K }>, "kind">;
function symbol<K extends SymbolKind>(kind: K, name: string) {
   const Component = React.forwardRef<SVGSVGElement, SymbolStyleProps & OptionsFor<K>>(
      (props, ref) => <CircuitSymbol {...({ ...props, kind } as CircuitSymbolProps)} ref={ref} />
   );
   Component.displayName = name;
   return Component;
}
export const ACSource = symbol("ac_source", "ACSource");
export const DCSource = symbol("dc_source", "DCSource");
export const Resistor = symbol("resistor", "Resistor");
export const IECResistor = symbol("resistor_iec", "IECResistor");
export const Capacitor = symbol("capacitor", "Capacitor");
export const Inductor = symbol("inductor", "Inductor");
export const Diode = symbol("diode", "Diode");
export const LED = symbol("led", "LED");
export const LDR = symbol("ldr", "LDR");
export const NPNTransistor = symbol("npn", "NPNTransistor");
export const PNPTransistor = symbol("pnp", "PNPTransistor");
export const NMOS = symbol("nmos", "NMOS");
export const PMOS = symbol("pmos", "PMOS");
export const Speaker = symbol("speaker", "Speaker");
export const Microphone = symbol("microphone", "Microphone");
export const Lamp = symbol("lamp", "Lamp");
export const Fuse = symbol("fuse", "Fuse");
export const VariableResistor = symbol("variable_resistor", "VariableResistor");
export const Potentiometer = symbol("potentiometer", "Potentiometer");
export const Switch = symbol("switch", "Switch");
export const PushButton = symbol("push_button", "PushButton");
export const OpAmp = symbol("op_amp", "OpAmp");
export const IntegratedCircuit = symbol("ic", "IntegratedCircuit");