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
        <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2">
        <h2 className="sm:col-span-2 text-lg font-semibold text-zinc-900">
          Paper details
        </h2>
        <label className="block text-sm font-medium text-zinc-700">
          Class
          <input
            className="mt-1 w-full rounded border border-zinc-300 px-3 py-2"
            value={className}
            onChange={(e) => setClassName(e.target.value)}
            required
          />
        </label>
        <label className="block text-sm font-medium text-zinc-700">
          Subject
          <input
            className="mt-1 w-full rounded border border-zinc-300 px-3 py-2"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
          />
        </label>
        <label className="block text-sm font-medium text-zinc-700">
          Session
          <select
            className="mt-1 w-full rounded border border-zinc-300 px-3 py-2"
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
        <label className="block text-sm font-medium text-zinc-700">
          Test time
          <input
            className="mt-1 w-full rounded border border-zinc-300 px-3 py-2"
            value={testTime}
            onChange={(e) => setTestTime(e.target.value)}
            required
          />
        </label>
      </section>

      <section className="rounded border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-950">
        <p className="font-medium">Typing &amp; equations</p>
        <p className="mt-1">
          Use the toolbar for bold, italic, underline, and sub/superscript.
          Click <strong>Equation</strong> to open a visual builder (like Word):
          pick a template (fraction, integral, matrix, chemistry), edit it on
          screen, then Insert. Double-click an existing formula to edit it.
        </p>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-900">
            Section A — MCQs
          </h2>
          <button
            type="button"
            className="rounded border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50"
            onClick={() => setMcqs((m) => [...m, emptyMcq()])}
          >
            Add MCQ
          </button>
        </div>
        {mcqs.map((q, i) => (
          <div
            key={`mcq-${i}`}
            className="space-y-3 rounded border border-zinc-200 p-4"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-zinc-800">MCQ {i + 1}</p>
              <button
                type="button"
                className="text-sm text-red-600 hover:underline"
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
            <div className="grid gap-2 sm:grid-cols-2">
              {(["A", "B", "C", "D"] as const).map((label, oi) => (
                <div key={label} className="space-y-1">
                  <p className="text-xs font-medium text-zinc-600">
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
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-900">
            Subjective questions
          </h2>
          <button
            type="button"
            className="rounded border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50"
            onClick={() => setSubjective((s) => [...s, emptySubjective()])}
          >
            Add question
          </button>
        </div>
        {subjective.map((q, i) => (
          <div
            key={`subj-${i}`}
            className="space-y-3 rounded border border-zinc-200 p-4"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-zinc-800">
                Question {i + 1}
              </p>
              <button
                type="button"
                className="text-sm text-red-600 hover:underline"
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
            <label className="block text-sm font-medium text-zinc-700">
              Blank lines (shared for all parts)
              <input
                type="number"
                min={0}
                className="mt-1 w-32 rounded border border-zinc-300 px-3 py-2"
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
                <p className="text-sm font-medium text-zinc-700">Sub-parts</p>
                <button
                  type="button"
                  className="text-sm text-zinc-700 hover:underline"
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
                <div key={pi} className="flex gap-2 items-start">
                  <span className="mt-3 w-6 text-sm font-semibold">
                    {String.fromCharCode(97 + pi)}.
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
                    className="mt-2 text-sm text-red-600"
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

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => submit("preview")}
          className="rounded border border-zinc-300 px-4 py-2.5 text-sm font-medium hover:bg-zinc-50 disabled:opacity-60"
        >
          {busy === "preview" ? "Opening…" : "Preview"}
        </button>
        <button
          type="submit"
          disabled={busy !== null}
          className="rounded bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
        >
          {busy === "pdf" ? "Generating PDF…" : "Download PDF"}
        </button>
      </div>
    </form>
  );
}
