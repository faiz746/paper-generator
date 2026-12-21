"use client";

import { FormEvent, useState } from "react";
import type { Mcq, SubjectiveQuestion } from "@/lib/paper-schema";
import { isRichContentEmpty } from "@/lib/rich-html";
import { RichTextEditor } from "@/components/editor/RichTextEditor";

type SessionItem = { id: string; label: string };

type Props = {
  sessions: SessionItem[];
};

function emptyMcq(): Mcq {
  return { text: "", options: ["", "", "", ""] };
}

function emptySubjective(): SubjectiveQuestion {
  return { text: "", parts: [], blankLines: 3 };
}

export function PaperForm({ sessions }: Props) {
  const [className, setClassName] = useState("");
  const [subject, setSubject] = useState("");
  const [sessionLabel, setSessionLabel] = useState(sessions[0]?.label || "");
  const [testTime, setTestTime] = useState("30 Mins");
  const [mcqs, setMcqs] = useState<Mcq[]>([emptyMcq()]);
  const [subjective, setSubjective] = useState<SubjectiveQuestion[]>([
    emptySubjective(),
  ]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<"preview" | "pdf" | null>(null);

  function updateMcq(index: number, patch: Partial<Mcq>) {
    setMcqs((list) =>
      list.map((q, i) => (i === index ? { ...q, ...patch } : q))
    );
  }

  function updateMcqOption(index: number, optIndex: number, value: string) {
    setMcqs((list) =>
      list.map((q, i) => {
        if (i !== index) return q;
        const options = [...q.options] as [string, string, string, string];
        options[optIndex] = value;
        return { ...q, options };
      })
    );
  }

  function updateSubjective(index: number, patch: Partial<SubjectiveQuestion>) {
    setSubjective((list) =>
      list.map((q, i) => (i === index ? { ...q, ...patch } : q))
    );
  }

  function cleanedPayload() {
    const cleanedMcqs = mcqs.filter(
      (q) =>
        !isRichContentEmpty(q.text) &&
        q.options.every((o) => !isRichContentEmpty(o))
    );
    const cleanedSubjective = subjective
      .map((q) => ({
        ...q,
        parts: (q.parts || []).filter((p) => !isRichContentEmpty(p.text)),
        blankLines: Number.isFinite(q.blankLines) ? q.blankLines : 3,
      }))
      .filter((q) => !isRichContentEmpty(q.text) || q.parts.length > 0);

    return {
      className: className.trim(),
      subject: subject.trim(),
      sessionLabel,
      testTime: testTime.trim(),
      mcqs: cleanedMcqs,
      subjective: cleanedSubjective,
    };
  }

  async function submit(mode: "preview" | "pdf") {
    setError("");
    setBusy(mode);
    try {
      const body = cleanedPayload();
      if (mode === "preview") {
        sessionStorage.setItem("paper-preview", JSON.stringify(body));
        window.open("/papers/preview", "_blank");
        return;
      }

      const res = await fetch("/api/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "PDF generation failed");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const safeSubject = subject.replace(/[^\w\-]+/g, "_") || "paper";
      const safeClass = className.replace(/[^\w\-]+/g, "_") || "class";
      a.href = url;
      a.download = `${safeSubject}_${safeClass}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(null);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    await submit("pdf");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      {error ? (
        <p className="ui-alert border border-red-200 bg-red-50 text-red-700">
          {error}
        </p>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2">
        <h2 className="ui-section-title sm:col-span-2">Paper details</h2>
        <label className="ui-label">
          Class
          <input
            className="ui-input"
            value={className}
            onChange={(e) => setClassName(e.target.value)}
            required
          />
        </label>
        <label className="ui-label">
          Subject
          <input
            className="ui-input"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
          />
        </label>
        <label className="ui-label">
          Session
          <select
            className="ui-input"
            value={sessionLabel}
            onChange={(e) => setSessionLabel(e.target.value)}
            required
          >
            {sessions.map((s) => (
              <option key={s.id} value={s.label}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className="ui-label">
          Test time
          <input
            className="ui-input"
            value={testTime}
            onChange={(e) => setTestTime(e.target.value)}
            required
          />
        </label>
      </section>

      <section className="rounded-2xl border border-[#d7e4f4] bg-[#f3f7fc] px-4 py-3 text-sm text-[#163a6b]">
        <p className="font-semibold">Typing &amp; equations</p>
        <p className="mt-1 leading-6">
          Use the toolbar for bold, italic, underline, and sub/superscript.
          Click <strong>Equation</strong> and use the math keyboard to build
          formulas (÷ for fraction, integral, root, Greek, and more), then
          Insert. Double-click an existing formula to edit it.
        </p>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="ui-section-title">Section A — MCQs</h2>
          <button
            type="button"
            className="ui-btn-ghost px-3 py-1.5 text-sm"
            onClick={() => setMcqs((m) => [...m, emptyMcq()])}
          >
            Add MCQ
          </button>
        </div>
        {mcqs.map((q, i) => (
          <div
            key={`mcq-${i}`}
            className="space-y-3 rounded-2xl border border-[var(--line)] bg-white p-4"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[#163a6b]">MCQ {i + 1}</p>
              <button
                type="button"
                className="ui-btn-danger"
                onClick={() => setMcqs((m) => m.filter((_, idx) => idx !== i))}
              >
                Remove
              </button>
            </div>
            <RichTextEditor
              value={q.text}
              onChange={(html) => updateMcq(i, { text: html })}
              placeholder="Question text"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              {(["A", "B", "C", "D"] as const).map((label, oi) => (
                <div key={label} className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#5c6778]">
                    Option {label}
                  </p>
                  <RichTextEditor
                    compact
                    value={q.options[oi]}
                    onChange={(html) => updateMcqOption(i, oi, html)}
                    placeholder={`Option ${label}`}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="ui-section-title">Subjective questions</h2>
          <button
            type="button"
            className="ui-btn-ghost px-3 py-1.5 text-sm"
            onClick={() => setSubjective((s) => [...s, emptySubjective()])}
          >
            Add question
          </button>
        </div>
        {subjective.map((q, i) => (
          <div
            key={`subj-${i}`}
            className="space-y-3 rounded-2xl border border-[var(--line)] bg-white p-4"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[#163a6b]">
                Question {i + 1}
              </p>
              <button
                type="button"
                className="ui-btn-danger"
                onClick={() =>
                  setSubjective((s) => s.filter((_, idx) => idx !== i))
                }
              >
                Remove
              </button>
            </div>
            <RichTextEditor
              value={q.text}
              onChange={(html) => updateSubjective(i, { text: html })}
              placeholder="Question text (optional if using parts only)"
            />
            <label className="ui-label">
              Blank lines (shared for all parts)
              <input
                type="number"
                min={0}
                className="ui-input ui-input-sm"
                value={q.blankLines}
                onChange={(e) =>
                  updateSubjective(i, {
                    blankLines: Number(e.target.value) || 0,
                  })
                }
              />
            </label>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="ui-label">Sub-parts</p>
                <button
                  type="button"
                  className="text-sm font-semibold text-[#1e4d8c] hover:underline"
                  onClick={() =>
                    updateSubjective(i, {
                      parts: [...(q.parts || []), { text: "" }],
                    })
                  }
                >
                  Add part
                </button>
              </div>
              {(q.parts || []).map((p, pi) => (
                <div key={pi} className="flex items-start gap-2">
                  <span className="mt-3 flex h-7 w-7 items-center justify-center rounded-full bg-[#eef3fa] text-sm font-semibold text-[#1e4d8c]">
                    {String.fromCharCode(97 + pi)}
                  </span>
                  <div className="flex-1">
                    <RichTextEditor
                      compact
                      value={p.text}
                      onChange={(html) => {
                        const parts = [...(q.parts || [])];
                        parts[pi] = { text: html };
                        updateSubjective(i, { parts });
                      }}
                      placeholder={`Part ${String.fromCharCode(97 + pi)}`}
                    />
                  </div>
                  <button
                    type="button"
                    className="ui-btn-danger mt-2"
                    onClick={() => {
                      const parts = (q.parts || []).filter(
                        (_, idx) => idx !== pi
                      );
                      updateSubjective(i, { parts });
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-white px-4 py-3">
        <p className="text-sm text-[var(--muted)]">
          Preview first, then download the print-ready PDF.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => submit("preview")}
            className="ui-btn-ghost"
          >
            {busy === "preview" ? "Opening…" : "Preview"}
          </button>
          <button
            type="submit"
            disabled={busy !== null}
            className="ui-btn-primary"
          >
            {busy === "pdf" ? "Generating PDF…" : "Download PDF"}
          </button>
        </div>
      </div>
    </form>
  );
}
