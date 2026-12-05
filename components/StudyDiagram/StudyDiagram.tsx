'use client'

import CircuitDiagram from "./Circuit/CircuitDiagram";
import MafsDiagram from "./MafsDiagram";

type StudyDiagramProps = {
   diagram: Diagram;
   size: number;
}

export default function StudyDiagram({ diagram, size }: StudyDiagramProps) {
   return (<>
      {diagram.type == "mafs" ? (
         <MafsDiagram graph={diagram} />
      ) : (
         <CircuitDiagram circuit={diagram.circuit} size={size} />
      )}
   </>)
}
