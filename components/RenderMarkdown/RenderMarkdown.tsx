'use client'
import "katex/dist/katex.min.css";
import "./RenderMarkdown.css"
import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import "katex/contrib/mhchem";
import { visit } from "unist-util-visit"
import type { Root } from "mdast";
import { normalizeText } from "@/utils/validate";

function remarkBetterInlineMath() {
   return (tree: Root) => {
      visit(tree, "inlineMath", (node) => {
         if (!node.value.trimStart().startsWith("\\displaystyle")) {
            node.value = `\\displaystyle ${node.value}`;
         }

         node.data ??= {};

         node.data.hChildren = [
            { type: "text", value: node.value }
         ];
      });
   };
}

export default function RenderMarkdown ({ content, styles }: { content: string, styles?: React.CSSProperties }) {
   const katexOptions = {
      throwOnError: false,
      strict: "ignore",
      // displayMode: true,
      output: "htmlAndMathml", // accessibility
      macros: {
         "\\R": "\\mathbb{R}",
         "\\N": "\\mathbb{N}",
         "\\Z": "\\mathbb{Z}",
         "\\vect": "\\boldsymbol{#1}",
         "\\dd": "\\mathrm{d}",
         "\\dv": "\\frac{\\mathrm{d}#1}{\\mathrm{d}#2}",
         "\\pdv": "\\frac{\\partial #1}{\\partial #2}",
      },
   };

   // rehypePlugins={[[rehypeKatex, katexOptions]]}

   return (
      <div className="math-markdown" style={styles??{}}>
         <ReactMarkdown
            remarkPlugins={[
               [remarkMath, { singleDollarTextMath: true }],
               remarkBetterInlineMath
            ]}
            rehypePlugins={[
               [rehypeKatex, katexOptions],
            ]}
         >
            {content}
            {/* {normalizeText(content)}    */}
         </ReactMarkdown>
      </div>
   )
}
