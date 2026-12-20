"use client";
import "mafs/core.css";
import "./StudyDiagram.css";
import { Coordinates, Line, Mafs, Plot, Point, Theme, Vector } from "mafs";

type Coordinate = [number, number];
type MafsDiagramData = {
   title?: string;
   caption?: string;
   type: "mafs";
   xRange: Coordinate;
   yRange: Coordinate;
   elements: (
      | { kind: "polynomial"; coefficients: number[] }
      | { kind: "exponential"; a: number; k: number; c: number }
      | { kind: "polyline"; points: Coordinate[] }
      | { kind: "point"; at: Coordinate }
      | { kind: "vector"; from: Coordinate; to: Coordinate }
   )[];
}

function evaluatePolynomial(coefficients: number[], x: number) {
   return coefficients.reduce((value, coefficient) => value * x + coefficient, 0);
}

function evaluateExponential(a: number, k: number, c: number, x: number) {
   return a * Math.exp(k * x) + c;
}

function getAxisSettings([start, end]: Coordinate, targetIntervals = 5) {
   const min = Math.min(start, end);
   const max = Math.max(start, end);

   // Give a constant-valued axis a visible range too.
   const fallback = Math.abs(min) * 0.1 || 1;
   const lower = min === max ? min - fallback : min;
   const upper = min === max ? max + fallback : max;

   const span = upper - lower;
   const rawStep = span / targetIntervals;
   const magnitude = 10 ** Math.floor(Math.log10(rawStep));
   const multiple = [1, 2, 5, 10].find(n => n * magnitude >= rawStep) ?? 10;
   const margin = span * 0.08;

   return {
      step: multiple * magnitude,
      range: [lower - margin, upper + margin] as Coordinate,
   };
}

export default function MafsDiagram({ graph }: { graph: MafsDiagramData }) {
   const xAxis = getAxisSettings(graph.xRange);
   const yAxis = getAxisSettings(graph.yRange);

   return (
      <div className="mafs-diagram-wrapper">
         <Mafs
            height={320}
            width={480}
            viewBox={{ x: xAxis.range, y: yAxis.range, padding: 0 }}
            preserveAspectRatio={false}
            pan={false}
            zoom={false}
         >
            <Coordinates.Cartesian 
               xAxis={{ lines: xAxis.step, subdivisions: false }}
               yAxis={{ lines: yAxis.step, subdivisions: false }}
            />

            {graph.elements.map((element: any, index: number) => {
               switch (element.kind) {
                  case "polynomial":
                     return (
                        <Plot.OfX
                           key={index}
                           y={(x) => evaluatePolynomial(element.coefficients, x)}
                           color={Theme.blue}
                        />
                     );

                  case "exponential":
                     return (
                        <Plot.OfX
                           key={index}
                           y={(x) => evaluateExponential(element.a, element.k, element.c, x)}
                           color={Theme.blue}
                           minSamplingDepth={10}
                        />
                     );

                  case "polyline":
                     // A chain of straight segments through the points, in order.
                     return (
                        <g key={index}>
                           {element.points.slice(1).map((p: any, i: any) => (
                              <Line.Segment
                                 key={i}
                                 point1={element.points[i]}
                                 point2={p}
                                 color={Theme.blue}
                              />
                           ))}
                        </g>
                     );

                  case "point":
                     return (
                        <Point
                           key={index}
                           x={element.at[0]}
                           y={element.at[1]}
                           color={Theme.orange}
                        />
                     );

                  case "vector":
                     return (
                        <Vector
                           key={index}
                           tail={element.from}
                           tip={element.to}
                           color={Theme.green}
                        />
                     );
               }
            })}
         </Mafs>
      </div>
   );
}