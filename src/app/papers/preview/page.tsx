"use client";

import { useEffect, useState } from "react";
import { ExamPaper } from "@/components/paper/ExamPaper";
import type { Branding, PaperInput } from "@/lib/paper-schema";

type PreviewState = PaperInput & { branding?: Branding };

export default function PreviewPage() {
  const [data, setData] = useState<PreviewState | null>(null);
  const [branding, setBranding] = useState<Branding | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const raw = sessionStorage.getItem("paper-preview");
    if (!raw) {
      setError("No preview data. Open preview from the create-paper form.");
      return;
    }
    try {
      setData(JSON.parse(raw));
    } catch {
      setError("Invalid preview data");
    }

    fetch("/api/profile")
      .then((r) => r.json())
      .then((p) => {
        setBranding({
          academyName: p.academyName,
          logoPath: p.logoPath,
          phone1: p.phone1,
          phone2: p.phone2,
        });
      })
      .catch(() => setError("Could not load profile branding"));
  }, []);

  if (error) {
    return (
      <p className="ui-alert border border-red-200 bg-red-50 text-red-700">
        {error}
      </p>
    );
  }

  if (!data || !branding) {
    return <p className="text-sm text-[var(--muted)]">Loading preview…</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1e4d8c]">
            Print preview
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            {data.subject || "Paper"} · Class {data.className || "—"}
          </h1>
        </div>
        <button
          type="button"
          className="ui-btn-ghost"
          onClick={() => window.close()}
        >
          Close
        </button>
      </div>
      <div className="rounded-[1.25rem] bg-[#d9d3c6] p-4 sm:p-6">
        <div className="mx-auto max-w-[8.5in] bg-white p-4 shadow-[0_18px_40px_rgba(28,36,48,0.16)]">
          <ExamPaper
            branding={branding}
            className={data.className}
            subject={data.subject}
            sessionLabel={data.sessionLabel}
            testTime={data.testTime}
            mcqs={data.mcqs}
            subjective={data.subjective}
            logoSrc={branding.logoPath || "/assets/sample-logo.png"}
          />
        </div>
      </div>
    </div>
  );
}
