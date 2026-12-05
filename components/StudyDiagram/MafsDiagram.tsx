"use client";
import "mafs/core.css";
import "./StudyDiagram.css";
import { Coordinates, Mafs, Plot, Point, Theme, Vector } from "mafs";

type Coordinate = [number, number];
type MafsDiagramData = {
   title?: string;
   caption?: string;
   type: "mafs";
   xRange: Coordinate;
   yRange: Coordinate;
   elements: (
      | { kind: "polynomial"; coefficients: number[] }
      | { kind: "point"; at: Coordinate }
      | { kind: "vector"; from: Coordinate; to: Coordinate }
   )[];
}

function evaluatePolynomial(coefficients: number[], x: number) {
   return coefficients.reduce((value, coefficient) => value * x + coefficient, 0);
}

export default function MafsDiagram({ graph }: { graph: MafsDiagramData }) {
   return (
      <div className="mafs-diagram-wrapper">
         <Mafs
            height={320}
            viewBox={{ x: graph.xRange, y: graph.yRange }}
            pan={false}
            zoom={false}
         >
            <Coordinates.Cartesian />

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