"use client";

import { NodeViewWrapper } from "@tiptap/react";
import type { NodeViewProps } from "@tiptap/react";
import { renderLatexToHtml } from "@/lib/math-text";
import "katex/dist/katex.min.css";

export function MathNodeView({ node }: NodeViewProps) {
  const latex = String(node.attrs.latex || "");
  const display = node.type.name === "mathDisplay";
  const html = renderLatexToHtml(latex, display);

  return (
    <NodeViewWrapper
      as={display ? "div" : "span"}
      className={display ? "my-1" : "inline-block align-middle"}
      contentEditable={false}
    >
      <span
        className="rounded px-0.5 ring-1 ring-sky-200 bg-sky-50"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </NodeViewWrapper>
  );
}
