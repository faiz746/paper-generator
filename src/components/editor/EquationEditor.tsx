"use client";

import { useEffect, useRef, useState } from "react";
import type { MathfieldElement } from "mathlive";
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

      requestAnimationFrame(() => {
        mf.focus();
        mf.executeCommand("showVirtualKeyboard");
      });
    })();

    return () => {
      cancelled = true;
      mfRef.current?.executeCommand("hideVirtualKeyboard");
      mfRef.current = null;
      if (host) host.innerHTML = "";
      window.mathVirtualKeyboard?.hide();
    };
    // Mount once per panel open; parent remounts with key when needed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setDisplay(initialDisplay);
  }, [initialDisplay]);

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
    <div className="space-y-3 border-b border-[#d7e4f4] bg-[#f3f7fc] px-3 py-3">
      <div>
        <p className="text-xs font-semibold text-[#163a6b]">
          {editing ? "Edit equation" : "Insert equation"}
        </p>
        <p className="mt-0.5 text-[11px] leading-5 text-[#3d5a80]">
          Use the math keyboard: <strong>123</strong> for numbers and ÷
          (fraction), <strong>∞/=C</strong> for integral, limit, and root,{" "}
          <strong>abc</strong> for letters, <strong>αβγ</strong> for Greek.
          Click Insert when done.
        </p>
      </div>

      <div
        ref={hostRef}
        className="overflow-hidden rounded-xl border border-[#c9d7ea] bg-white shadow-sm"
      />
      {!ready ? (
        <p className="text-xs text-zinc-500">Loading equation editor…</p>
      ) : null}

      <label className="flex items-center gap-2 text-xs text-[#334155]">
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
          className="text-[11px] font-semibold text-[#1e4d8c] underline"
          onClick={() => setShowLatex((v) => !v)}
        >
          {showLatex ? "Hide LaTeX" : "Show LaTeX (advanced)"}
        </button>
        {showLatex ? (
          <textarea
            className="mt-1 w-full rounded-lg border border-[#d7d0c2] bg-white px-2 py-1.5 font-mono text-xs"
            rows={2}
            value={latexDraft}
            onChange={(e) => syncFromLatexInput(e.target.value)}
          />
        ) : null}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          className="ui-btn-primary px-3 py-1.5 text-xs"
          onClick={handleInsert}
        >
          {editing ? "Update" : "Insert"}
        </button>
        <button
          type="button"
          className="ui-btn-ghost px-3 py-1.5 text-xs"
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
