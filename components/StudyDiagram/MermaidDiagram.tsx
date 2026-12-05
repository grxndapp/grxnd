"use client";
import { useEffect, useState } from "react";

async function loadMermaid() {
   const { default: mermaid } = await import("mermaid");

   mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      suppressErrorRendering: true,
      maxTextSize: 10_000,
      maxEdges: 100,
      theme: "neutral",
      fontFamily: "Inter, system-ui, sans-serif",
   });

   return mermaid;
}

let mermaidPromise: ReturnType<typeof loadMermaid> | undefined;

function getMermaid() {
   mermaidPromise ??= loadMermaid().catch((error) => {
      mermaidPromise = undefined;
      throw error;
   });

   return mermaidPromise;
}

type RenderResult = {
   source: string;
   svg: string | null;
};

export default function MermaidDiagram({ source }: { source: string }) {
   const definition = source.trim();
   const [result, setResult] = useState<RenderResult | null>(null);

   useEffect(() => {
      let active = true;

      async function renderDiagram() {
         try {
         if (
            definition.length > 10_000 ||
            !/^(flowchart|erDiagram)\b/.test(definition) ||
            definition.includes("%%{")
         ) {
            throw new Error("Expected a flowchart or ER diagram.");
         }

         const mermaid = await getMermaid();
         if (!active) return;

         const id = `grxnd-mermaid-${crypto.randomUUID()}`;
         const { svg } = await mermaid.render(id, definition);

         if (active) setResult({ source: definition, svg });
         } catch (error) {
         if (!active) return;

         console.warn("Could not render Mermaid diagram:", error);
         setResult({ source: definition, svg: null });
         }
      }

      void renderDiagram();

      return () => {
         active = false;
      };
   }, [definition]);

   if (result?.source !== definition) {
      return <p role="status">Drawing diagram…</p>;
   }

   if (!result.svg) {
      return <p role="status">This diagram couldn’t be displayed.</p>;
   }

   return (
      <div
         className="mermaid-diagram"
         style={{ maxWidth: "100%", overflowX: "auto", textAlign: "center" }}
         dangerouslySetInnerHTML={{ __html: result.svg }}
      />
   );
}