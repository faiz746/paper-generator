"use client";

import { useEffect, useRef, useState } from "react";
import type { MathfieldElement } from "mathlive";
import { MATH_SNIPPETS } from "@/lib/math-snippets";
import "mathlive/static.css";
import "mathlive/fonts.css";

export type EquationInsertPayload = {
  latex: string;
  display: boolean;
};

type Props = {
  initialLatex?: string;
  initialDisplay?: boolean;
  editing?: boolean;
  onInsert: (payload: EquationInsertPayload) => void;
  onCancel: () => void;
};

export function EquationEditor({
  initialLatex = "",
  initialDisplay = false,
  editing = false,
  onInsert,
  onCancel,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const mfRef = useRef<MathfieldElement | null>(null);
  const [display, setDisplay] = useState(initialDisplay);
  const [showLatex, setShowLatex] = useState(false);
  const [latexDraft, setLatexDraft] = useState(initialLatex);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const host = hostRef.current;
    if (!host) return;

    (async () => {
      const { MathfieldElement } = await import("mathlive");
      if (cancelled || !hostRef.current) return;

      // Ensure custom element is registered (side effect of import).
      void MathfieldElement;

      const mf = new MathfieldElement();
      mf.value = initialLatex;
      mf.style.width = "100%";
      mf.style.minHeight = "3.25rem";
      mf.style.padding = "0.5rem";
      mf.style.fontSize = "1.25rem";
      mf.setAttribute("virtual-keyboard-mode", "manual");

      host.innerHTML = "";
      host.appendChild(mf);
      mfRef.current = mf;
      setReady(true);
      setLatexDraft(mf.value);

      mf.addEventListener("input", () => {
        setLatexDraft(mf.value);
      });

      // Focus after mount
      requestAnimationFrame(() => mf.focus());
    })();

    return () => {
      cancelled = true;
      mfRef.current = null;
      if (host) host.innerHTML = "";
    };
    // Mount once per panel open; parent remounts with key when needed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setDisplay(initialDisplay);
  }, [initialDisplay]);

  function applySnippet(latex: string) {
    const mf = mfRef.current;
    if (!mf) return;
    mf.value = latex;
    setLatexDraft(latex);
    mf.focus();
  }

  function syncFromLatexInput(next: string) {
    setLatexDraft(next);
    const mf = mfRef.current;
    if (mf) mf.value = next;
  }

  function handleInsert() {
    const mf = mfRef.current;
    const latex = (mf?.getValue?.("latex") ?? mf?.value ?? latexDraft).trim();
    if (!latex) return;
    onInsert({ latex, display });
  }

  return (
    <div className="space-y-3 border-b border-zinc-200 bg-sky-50 px-3 py-3">
      <div>
        <p className="text-xs font-semibold text-zinc-800">
          {editing ? "Edit equation" : "Insert equation"}
        </p>
        <p className="mt-0.5 text-[11px] text-zinc-600">
          Tap a template, then edit in the box (like Word). Click Insert when
          done.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {MATH_SNIPPETS.map((s) => (
          <button
            key={s.id}
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => applySnippet(s.latex)}
            className="rounded-full border border-sky-300 bg-white px-2.5 py-1 text-[11px] font-medium text-sky-950 hover:bg-sky-100"
          >
            {s.label}
          </button>
        ))}
      </div>

      <div
        ref={hostRef}
        className="rounded border border-zinc-300 bg-white shadow-sm"
      />
      {!ready ? (
        <p className="text-xs text-zinc-500">Loading equation editor…</p>
      ) : null}

      <label className="flex items-center gap-2 text-xs text-zinc-700">
        <input
          type="checkbox"
          checked={display}
          onChange={(e) => setDisplay(e.target.checked)}
        />
        Show on its own line (larger)
      </label>

      <div>
        <button
          type="button"
          className="text-[11px] text-sky-800 underline"
          onClick={() => setShowLatex((v) => !v)}
        >
          {showLatex ? "Hide LaTeX" : "Show LaTeX (advanced)"}
        </button>
        {showLatex ? (
          <textarea
            className="mt-1 w-full rounded border border-zinc-300 bg-white px-2 py-1.5 font-mono text-xs"
            rows={2}
            value={latexDraft}
            onChange={(e) => syncFromLatexInput(e.target.value)}
          />
        ) : null}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          className="rounded bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
          onClick={handleInsert}
        >
          {editing ? "Update" : "Insert"}
        </button>
        <button
          type="button"
          className="rounded border border-zinc-300 bg-white px-3 py-1.5 text-xs hover:bg-zinc-50"
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
