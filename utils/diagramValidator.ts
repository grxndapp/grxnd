// isValidDiagram.ts
// true  = {} (no diagram) or a fully valid mafs / circuit-diagram object
// false = anything else
// Use `isDrawableDiagram` when you only want diagrams that should actually render.

const isObj = (v: unknown): v is Record<string, any> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

const isCoord = (v: unknown): v is [number, number] =>
  Array.isArray(v) && v.length === 2 && v.every(isNum);

const onlyKeys = (o: Record<string, any>, allowed: string[]) =>
  Object.keys(o).every((k) => allowed.includes(k));

const COMPONENT_PINS: Record<string, string[]> = {
   resistor: ["1", "2"],
   capacitor: ["1", "2"],
   switch: ["1", "2"],
   lamp: ["1", "2"],
   ac_source: ["1", "2"],
   dc_source: ["+", "-"],
   op_amp: ["+", "-", "out"],
   npn: ["B", "C", "E"],
};

const COLUMNS = ["left", "central", "right"];
const ROWS = [0, 1, 2];
const ID_PATTERN = /^[A-Za-z][A-Za-z0-9_]*$/;

function validMafs(d: Record<string, any>): boolean {
   if (!onlyKeys(d, ["type", "xRange", "yRange", "elements"])) return false;
   const { xRange: xr, yRange: yr, elements } = d;
   if (!isCoord(xr) || !isCoord(yr) || !(xr[0] < xr[1]) || !(yr[0] < yr[1])) return false;
   if (!Array.isArray(elements) || elements.length < 1 || elements.length > 40) return false;

   const inside = (p: [number, number]) =>
      p[0] >= xr[0] - 1e-6 && p[0] <= xr[1] + 1e-6 &&
      p[1] >= yr[0] - 1e-6 && p[1] <= yr[1] + 1e-6;

   return elements.every((el: any) => {
      if (!isObj(el)) return false;
      switch (el.kind) {
         case "polynomial":
            return (
               onlyKeys(el, ["kind", "coefficients"]) &&
               Array.isArray(el.coefficients) &&
               el.coefficients.length >= 1 &&
               el.coefficients.length <= 6 &&
               el.coefficients.every(isNum)
            );
         case "vector":
            return (
               onlyKeys(el, ["kind", "from", "to"]) &&
               isCoord(el.from) && isCoord(el.to) &&
               (el.from[0] !== el.to[0] || el.from[1] !== el.to[1]) &&
               inside(el.from) && inside(el.to)
            );
         case "point":
            return onlyKeys(el, ["kind", "at"]) && isCoord(el.at) && inside(el.at);
         case "exponential":
            return onlyKeys(el, ["kind", "a", "k", "c"]) && isNum(el.a) && isNum(el.k) && isNum(el.c);
         case "polyline":
            return (
               onlyKeys(el, ["kind", "points"]) &&
               Array.isArray(el.points) && el.points.length >= 2 && el.points.length <= 30 &&
               el.points.every((p: any) => isCoord(p) && inside(p))
            );
         default:
            return false;
      }
   });
}

function validCircuit(d: Record<string, any>): boolean {
   if (!onlyKeys(d, ["type", "circuit"]) || !isObj(d.circuit)) return false;
   if (!onlyKeys(d.circuit, ["components", "nets"])) return false;
   const { components, nets } = d.circuit;
   if (!Array.isArray(components) || components.length < 2 || components.length > 12) return false;
   if (!Array.isArray(nets) || nets.length < 2) return false;

   const typeById = new Map<string, string>();
   const positions = new Set<string>();

   for (const c of components) {
      if (!isObj(c) || !onlyKeys(c, ["id", "type", "position", "label", "rotation", "closed"])) return false;
      if (typeof c.id !== "string" || !ID_PATTERN.test(c.id) || typeById.has(c.id)) return false;
      if (typeof c.type !== "string" || !(c.type in COMPONENT_PINS)) return false;
      if (!isObj(c.position) || !onlyKeys(c.position, ["column", "row"])) return false;
      if (!COLUMNS.includes(c.position.column) || !ROWS.includes(c.position.row)) return false;
      const pos = `${c.position.column}:${c.position.row}`;
      if (positions.has(pos)) return false;
      positions.add(pos);
      if (typeof c.label !== "string") return false;
      if (c.rotation !== undefined && c.rotation !== 0) return false;
      if (c.closed !== undefined && (typeof c.closed !== "boolean" || c.type !== "switch")) return false;
      typeById.set(c.id, c.type);
   }

   const netIds = new Set<string>();
   const usedPins = new Set<string>();
   const parent = new Map<string, string>([...typeById.keys()].map((id) => [id, id]));
   const find = (x: string): string => {
      while (parent.get(x) !== x) x = parent.get(x)!;
      return x;
   };

   for (const n of nets) {
      if (!isObj(n) || !onlyKeys(n, ["id", "label", "pins"])) return false;
      if (typeof n.id !== "string" || !n.id || netIds.has(n.id)) return false;
      netIds.add(n.id);
      if (n.label !== undefined && typeof n.label !== "string") return false;
      if (!Array.isArray(n.pins) || n.pins.length < 2) return false;

      let firstComp: string | null = null;
      for (const p of n.pins) {
         if (typeof p !== "string") return false;
         const dot = p.indexOf(".");
         if (dot < 1) return false;
         const compId = p.slice(0, dot);
         const pin = p.slice(dot + 1);
         const type = typeById.get(compId);
         if (!type || !COMPONENT_PINS[type].includes(pin)) return false;
         if (usedPins.has(p)) return false; // pin listed twice or in two nets
         usedPins.add(p);
         if (firstComp === null) firstComp = compId;
         else parent.set(find(compId), find(firstComp));
      }
   }

   // every pin of every component is connected
   for (const [id, type] of typeById) {
      if (!COMPONENT_PINS[type].every((pin) => usedPins.has(`${id}.${pin}`))) return false;
   }
   // one connected circuit
   return new Set([...typeById.keys()].map(find)).size === 1;
}

/** true for {} or a fully valid mafs / circuit-diagram object, otherwise false */
export function isValidDiagram(diagram: unknown): boolean {
   let d = diagram;
   if (typeof d === "string") {
      try { d = JSON.parse(d); } catch { return false; }
   }
   if (!isObj(d)) return false;
   if (Object.keys(d).length === 0) return true;
   if (d.type === "mafs") return validMafs(d);
   if (d.type === "circuit-diagram") return validCircuit(d);
   return false;
}

/** true only when there is a valid, non-empty diagram to render */
export function isDrawableDiagram(diagram: unknown): boolean {
   return isValidDiagram(diagram) && isObj(diagram) && Object.keys(diagram).length > 0;
}

/** walks a note and replaces every invalid diagram with {} */
export function sanitizeNoteDiagrams<T extends { note?: any[] }>(noteJson: T): T {
   const out: T = JSON.parse(JSON.stringify(noteJson));
   const fix = (holder: any) => {
      if (holder && typeof holder === "object" && !isValidDiagram(holder.diagram)) holder.diagram = {};
   };

   (out.note ?? []).forEach((s: any) => {
      fix(s);
      (s.rules ?? []).forEach(fix);
      [...(s.examples ?? []), ...(s.practiceQuestions ?? [])].forEach((q: any) => {
         fix(q);
         fix(q.solution);
      });
      fix(s.summary);
   });

   return out;
}