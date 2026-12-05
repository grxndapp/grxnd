import type { CSSProperties } from "react";
import { CircuitSymbol, getCircuitPins, isSymbolKind, type CircuitPin, type ICOptions,
  type Rotation, type SymbolSpec } from "./ComponentSymbols";

type Column = "left" | "central" | "center" | "right";
export type CircuitPart = {
  id: string;
  type: SymbolSpec["kind"] | "mosfet";
  position: { column: Column; row: number };
  label?: string;
  rotation?: Rotation;
  closed?: boolean;
  pressed?: boolean;
  normallyClosed?: boolean;
  showPowerPins?: boolean;
} & ICOptions;
export type Circuit = {
  components: CircuitPart[];
  nets: { id: string; label?: string; pins: string[] }[];
};
type Point = { x: number; y: number };
type Box = Point & { w: number; h: number };
type Port = { pin: CircuitPin; exit: Point };
const SIZE = 80;
const GAP = 10;

const columns = new Map<string, number>([["left",0], ["central",1], ["center",1], ["right",2]]);
const verticalDefaults = new Set(["ac_source","dc_source","resistor","resistor_iec","capacitor","inductor",
  "diode","led","ldr","lamp","fuse","variable_resistor","switch","push_button"]);
function specification(c: CircuitPart): SymbolSpec {
  const kind = c.type === "mosfet" ? "nmos" : c.type;
  if (!isSymbolKind(kind)) throw Error("Unknown symbol on " + c.id + ": " + kind);
  switch (kind) {
    case "ic": return { kind, leftPins: c.leftPins, rightPins: c.rightPins, chipLabel: c.chipLabel };
    case "switch": return { kind, closed: c.closed };
    case "push_button": return { kind, pressed: c.pressed, normallyClosed: c.normallyClosed };
    case "op_amp": return { kind, showPowerPins: c.showPowerPins };
    default: return { kind };
  }
}
function exitPoint(pin: CircuitPin): Point {
  const dx = pin.direction === "right" ? GAP : pin.direction === "left" ? -GAP : 0;
  const dy = pin.direction === "down" ? GAP : pin.direction === "up" ? -GAP : 0;
  return { x: pin.x+dx, y: pin.y+dy };
}
function overlaps(a: Box, b: Box, gap = 0) {
  return a.x <= b.x+b.w+gap && b.x <= a.x+a.w+gap && a.y <= b.y+b.h+gap && b.y <= a.y+a.h+gap;
}
type Caption = { text: string; box: Box; anchor: "start" | "middle" | "end"; bold: boolean };

// Half-height of the artwork perpendicular to its leads, on the symbol's 100-unit grid.
const inkRadius: Partial<Record<SymbolSpec["kind"], number>> = {
  resistor: 10, resistor_iec: 8, capacitor: 20, inductor: 10, diode: 16,
  led: 30, ldr: 39, lamp: 21, fuse: 8, variable_resistor: 23,
  dc_source: 21, ac_source: 21, switch: 20, push_button: 34, microphone: 21,
  speaker: 32, op_amp: 32, ic: 50, potentiometer: 50,
};
function componentCaptions(part: { id: string; label?: string; spec: SymbolSpec;
  placement: { x: number; y: number; rotation: Rotation } }, pins: CircuitPin[]): Caption[] {
  const { x, y, rotation } = part.placement;
  const vertical = rotation === 90 || rotation === 270;
  const cx = x + SIZE / 2, cy = y + SIZE / 2;
  const radius = (inkRadius[part.spec.kind] ?? 50) * SIZE / 100;
  const result: Caption[] = [];
  for (const isValue of [true, false]) {
    const text = isValue ? part.label : part.id;
    if (!text) continue;
    const side = vertical ? (isValue ? "right" : "left") : (isValue ? "up" : "down");
    // Leave a turn available between a side pin (e.g. MOSFET drain) and a caption.
    const distance = pins.some(pin => pin.direction === side) ? SIZE / 2 + GAP + 7 : radius + 4;
    const w = Math.max(8, Array.from(text).length * 9), h = 18;
    const left = vertical ? (isValue ? cx + distance : cx - distance - w) : cx - w / 2;
    const top = vertical ? cy - h / 2 : (isValue ? cy - distance - h : cy + distance);
    result.push({ text, box: { x: left, y: top, w, h },
      anchor: vertical ? (isValue ? "start" : "end") : "middle", bold: true });
  }
  return result;
}
function segment(a: Point,b: Point): Box {
  return { x: Math.min(a.x,b.x), y: Math.min(a.y,b.y), w: Math.abs(a.x-b.x), h: Math.abs(a.y-b.y) };
}

// The queue stores direction as part of the state so a turn has an explicit cost.
type Entry = { state: number; cost: number };
class MinQueue {
  items: Entry[] = [];
  push(entry: Entry) {
    let i = this.items.length;
    this.items.push(entry);
    while (i > 0) {
      const parent = (i-1) >> 1;
      if (this.items[parent].cost <= entry.cost) break;
      this.items[i] = this.items[parent];
      i = parent;
    }
    this.items[i] = entry;
  }
  pop() {
    const first = this.items[0], last = this.items.pop()!;
    if (!this.items.length) return first;
    let i = 0;
    while (2*i+1 < this.items.length) {
      let child = 2*i+1;
      if (child+1 < this.items.length && this.items[child+1].cost < this.items[child].cost) child++;
      if (this.items[child].cost >= last.cost) break;
      this.items[i] = this.items[child];
      i = child;
    }
    this.items[i] = last;
    return first;
  }
}

// Keep only endpoints and actual corners in the emitted SVG path.
function simplify(points: Point[]) {
  const result: Point[] = [];
  for (const p of points) {
    const b = result[result.length-1], a = result[result.length-2];
    if (b && b.x === p.x && b.y === p.y) continue;
    if (a && ((a.x === b.x && b.x === p.x) || (a.y === b.y && b.y === p.y))) result.pop();
    result.push(p);
  }
  return result;
}

function makeLayout(input: Circuit | string) {
  const data: Circuit = typeof input === "string" ? JSON.parse(input) : input;
  if (!Array.isArray(data?.components) || !data.components.length || !Array.isArray(data.nets))
    throw Error("Expected components and nets arrays with at least one component.");
  const rows = [...new Set(data.components.map(c => c.position?.row))].sort((a,b) => a-b);
  const usedColumns = [...new Set(data.components.map(c => columns.get(c.position?.column)))].sort();
  const ids = new Set<string>(), cells = new Set<string>();
  const ports = new Map<string,Port>();
  const measured = data.components.map(c => {
    const col = columns.get(c.position?.column);
    if (!c.id || c.id.includes(".") || ids.has(c.id)) throw Error("Invalid or duplicate component ID: " + c.id);
    if (col === undefined || !Number.isSafeInteger(c.position.row)) throw Error("Invalid position on " + c.id);
    const cell = col + "/" + c.position.row;
    if (cells.has(cell)) throw Error("Two components occupy " + cell);
    ids.add(c.id); cells.add(cell);
    const spec = specification(c);
    const rotation = c.rotation ?? (verticalDefaults.has(spec.kind) ? 90 : 0);
    if (![0,90,180,270].includes(rotation)) throw Error("Invalid rotation on " + c.id);
    const placement = { x: 0, y: 0, size: SIZE, rotation };
    const localPins = Object.values(getCircuitPins(spec, placement));
    const captions = componentCaptions({ ...c, spec, placement }, localPins);
    return { c, spec, rotation, captions, column: usedColumns.indexOf(col), row: rows.indexOf(c.position.row) };
  });

  // Each band reserves space only on the sides where its captions extend.
  function offsets(axis: "column" | "row", count: number) {
    const horizontal = axis === "column";
    const bands = Array.from({ length: count }, () => ({ start: 0, end: SIZE }));
    for (const part of measured) {
      const band = bands[part[axis]];
      for (const { box } of part.captions) {
        const start = horizontal ? box.x : box.y;
        band.start = Math.min(band.start, start);
        band.end = Math.max(band.end, start + (horizontal ? box.w : box.h));
      }
    }
    let cursor = 0;
    return bands.map(band => {
      const origin = cursor - band.start;
      cursor = origin + band.end + 2 * GAP + 6;
      return origin;
    });
  }
  const xsByColumn = offsets("column", usedColumns.length);
  const ysByRow = offsets("row", rows.length);
  const parts = measured.map(({ c, spec, rotation, captions, column, row }) => {
    const x = xsByColumn[column], y = ysByRow[row];
    const placement = { x, y, size: SIZE, rotation };
    const pinMap = getCircuitPins(spec,placement);
    for (const [name,pin] of Object.entries(pinMap)) {
      const port = { pin, exit: exitPoint(pin) };
      ports.set(c.id+"."+name,port);
      if (spec.kind === "speaker") ports.set(c.id+"."+(name === "1" ? "+" : "-"),port);
    }
    const part = { id:c.id, label:c.label, spec, placement, box:{x,y,w:SIZE,h:SIZE} };
    return { ...part, captions: captions.map(caption => ({
      ...caption, box: { ...caption.box, x: x + caption.box.x, y: y + caption.box.y },
    })) };
  });
  const netIds = new Set<string>(), claimed = new Set<Port>();
  const nets = data.nets.map(net => {
    if (!net.id || netIds.has(net.id) || !Array.isArray(net.pins) || !net.pins.length)
      throw Error("Invalid or duplicate net: " + net.id);
    netIds.add(net.id);
    return { ...net, terminals: net.pins.map(ref => {
      const port = ports.get(ref);
      if (!port) throw Error("Unknown pin " + ref + " on " + net.id);
      if (claimed.has(port)) throw Error("Pin connected twice: " + ref);
      claimed.add(port);
      return port;
    }) };
  });

  // Coordinate lines pass through exact transformed pin exits, including fractional IC pin positions.
  const xSet = new Set<number>(), ySet = new Set<number>();
  for (const {box} of parts) {
    for (const offset of [-2*GAP,-GAP,SIZE/2,SIZE+GAP,SIZE+2*GAP]) {
      xSet.add(box.x+offset); ySet.add(box.y+offset);
    }
  }
  const labels: Caption[] = parts.flatMap(part => part.captions);
  const occupiedLabels = labels.map(label => label.box);
  const obstacles = [...parts.map(p => p.box), ...occupiedLabels];
  for (const box of occupiedLabels) {
    xSet.add(box.x - 4); xSet.add(box.x + box.w + 4);
    ySet.add(box.y - 4); ySet.add(box.y + box.h + 4);
  }
  for (const port of new Set(ports.values())) {
    xSet.add(port.exit.x); ySet.add(port.exit.y);
    obstacles.push(segment(port.pin,port.exit));
  }
  const xs = [...xSet].sort((a,b)=>a-b), ys = [...ySet].sort((a,b)=>a-b);
  const W = xs.length;
  const point = (n: number): Point => ({x:xs[n%W],y:ys[Math.floor(n/W)]});
  const index = (p: Point) => ys.indexOf(p.y)*W+xs.indexOf(p.x);
  // Test the entire edge: compressed coordinates may span a whole symbol.
  const edges: {to:number; axis:number; length:number}[][] = Array.from({length:W*ys.length},()=>[]);
  for (let n=0; n<edges.length; n++) {
    for (const [offset,axis] of [[1,0],[W,1]]) {
      const to = n+offset;
      if (to >= edges.length || (axis===0 && to%W===0)) continue;
      const a=point(n), b=point(to);
      // Inset both ends slightly so an edge may depart an exit, never cut through a lead.
      const inset = 0.000001;
      const box = segment({x:a.x+(axis===0?inset:0), y:a.y+(axis===1?inset:0)},
        {x:b.x-(axis===0?inset:0), y:b.y-(axis===1?inset:0)});
      if (obstacles.some(obstacle=>overlaps(box,obstacle))) continue;
      const length = b.x-a.x+b.y-a.y;
      edges[n].push({to,axis,length});
      edges[to].push({to:n,axis,length});
    }
  }
  const reserved = new Set([...ports.values()].map(p=>index(p.exit)));
  const pinAxis = (p:Port) => p.pin.direction==="left" || p.pin.direction==="right" ? 0 : 1;
  function connect(start:Port, tree:Map<number,number>, occupied:Set<number>) {
    const initial = index(start.exit)*2+pinAxis(start);
    const queue = new MinQueue();
    queue.push({state:initial,cost:0});
    const costs = new Map([[initial,0]]), parents = new Map<number,number>();
    let bestCost = Infinity, bestState = -1;
    while (queue.items.length) {
      const {state,cost} = queue.pop();
      if (cost >= bestCost) break;
      if (cost !== costs.get(state)) continue;
      const n = Math.floor(state/2), axis = state%2;
      const mask = tree.get(n);
      if (mask !== undefined) {
        const total = cost + (mask & (1<<axis) ? 0 : 42);
        if (total < bestCost) { bestCost=total; bestState=state; }
        continue;
      }
      for (const edge of edges[n]) {
        if (occupied.has(edge.to) || (reserved.has(edge.to) && !tree.has(edge.to))) continue;
        const next=edge.to*2+edge.axis, nextCost=cost+edge.length+(edge.axis===axis?0:42);
        if (nextCost >= (costs.get(next) ?? Infinity)) continue;
        costs.set(next,nextCost); parents.set(next,state); queue.push({state:next,cost:nextCost});
      }
    }
    if (bestState < 0) return null;
    const path:number[]=[];
    for (let s:number|undefined=bestState; s!==undefined; s=parents.get(s)) path.push(Math.floor(s/2));
    return path.reverse();
  }

  type Wire = { id:string; label?:string; paths:Point[][]; dots:Point[] };
  function route(order:typeof nets) {
    const occupied=new Set<number>(), wires:Wire[]=[];
    for (const net of order) {
      const [first,...others]=net.terminals;
      const root=index(first.exit);
      const tree=new Map([[root,1<<pinAxis(first)]]), degree=new Map([[root,1]]);
      const paths:Point[][]=[];
      for (const terminal of others) {
        const path=connect(terminal,tree,occupied);
        if (!path) return {failed:net.id} as const;
        const start=path[0], end=path[path.length-1];
        degree.set(start,1);
        for (let i=1;i<path.length;i++) {
          const a=path[i-1], b=path[i], bit=a%W===b%W?2:1;
          for (const n of [a,b]) {
            degree.set(n,(degree.get(n)??0)+1);
            tree.set(n,(tree.get(n)??0)|bit);
          }
        }
        const points=[terminal.pin,...path.map(point)];
        if (!paths.length && end===root) points.push(first.pin);
        paths.push(simplify(points));
      }
      if (!paths.length) paths.push([first.pin,first.exit]);
      for (const n of tree.keys()) occupied.add(n);
      wires.push({id:net.id,label:net.label,paths,dots:[...degree].filter(([,d])=>d>2).map(([n])=>point(n))});
    }
    return {wires} as const;
  }
  let result=route(nets);
  if (!result.wires) result=route([...nets].reverse());
  if (!result.wires) throw Error("No clear wire route for " + result.failed + ". Move or rotate a component.");
  const wires=result.wires;
  const wireBoxes=wires.flatMap(w=>w.paths.flatMap(path=>path.slice(1).map((p,i)=>segment(path[i],p))));

  function label(text:string, candidates:Point[],bold:boolean) {
    const boxes=candidates.map(p=>({...p,w:Math.max(12,Array.from(text).length*9),h:16}));
    const box=boxes.find(b=>![...occupiedLabels,...parts.map(p=>p.box),...wireBoxes].some(o=>overlaps(b,o,2))) ?? boxes[0];
    occupiedLabels.push(box); labels.push({text,box,bold,anchor:"start"});
  }
  for (const wire of wires) {
    if (!wire.label) continue;
    const spans=wire.paths.flatMap(path=>path.slice(1).map((p,i)=>segment(path[i],p))).sort((a,b)=>b.w+b.h-a.w-a.h);
    const w=Array.from(wire.label).length*9;
    label(wire.label,spans.flatMap(s=>s.w ? [
      {x:s.x+(s.w-w)/2,y:s.y-20},{x:s.x+(s.w-w)/2,y:s.y+4}
    ] : [{x:s.x+6,y:s.y+s.h/2-8},{x:s.x-w-6,y:s.y+s.h/2-8}]),false);
  }
  const bounds=[...parts.map(p=>p.box),...wireBoxes,...occupiedLabels];
  const left=Math.min(...bounds.map(b=>b.x))-12, top=Math.min(...bounds.map(b=>b.y))-12;
  const width=Math.max(...bounds.map(b=>b.x+b.w))+12-left, height=Math.max(...bounds.map(b=>b.y+b.h))+12-top;
  return {parts,wires,labels,viewBox:[left,top,width,height].join(" ")};
}

export default function CircuitDiagram({circuit,size="100%",color="currentColor",title="Circuit diagram",className,style}:{
  circuit:Circuit|string; size?:number|string; color?:string; title?:string; className?:string; style?:CSSProperties;
}) {
  let diagram:ReturnType<typeof makeLayout>;
  try { diagram=makeLayout(circuit); }
  catch (error) { return <p role="alert">Circuit diagram: {error instanceof Error?error.message:"Invalid circuit"}</p>; }
  return <svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label={title} viewBox={diagram.viewBox}
    className={className} style={{display:"block",width:size,maxWidth:"100%",height:"auto",color,...style}}>
    <title>{title}</title>
    {diagram.wires.map(w=><g key={w.id} data-net={w.id}>
      {w.paths.map((path,i)=><path key={i} d={path.map((p,j)=>j===0?`M${p.x} ${p.y}`:
        p.x===path[j-1].x?"V"+p.y:"H"+p.x).join(" ")} fill="none" stroke="currentColor"
        strokeWidth={1.65} strokeLinejoin="round" strokeLinecap="round"/>)}
      {w.dots.map(p=><circle key={p.x+","+p.y} cx={p.x} cy={p.y} r={3} fill="currentColor"/>)}
    </g>)}
    {diagram.parts.map(p=><CircuitSymbol key={p.id} {...p.spec} {...p.placement}
      color="currentColor" strokeWidth={1.65*100/SIZE} title={p.id}/>)}
    <g fontSize="12" fill="currentColor">
      {diagram.labels.map(({ text, box, anchor, bold }, i) => (
        <text key={i} textAnchor={anchor} dominantBaseline="central"
          x={box.x + (anchor === "middle" ? box.w / 2 : anchor === "end" ? box.w : 0)}
          y={box.y + box.h / 2} fontSize={bold ? 15 : 13} fontWeight={bold ? 700 : 500}>{text}</text>
      ))}
    </g>
  </svg>;
}

