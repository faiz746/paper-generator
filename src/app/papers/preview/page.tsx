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
    return <p className="text-sm text-red-600">{error}</p>;
  }

  if (!data || !branding) {
    return <p className="text-sm text-zinc-500">Loading preview…</p>;
  }

  return (
    <div className="bg-zinc-200 py-6">
      <div className="mx-auto max-w-[8.5in] bg-white p-4 shadow">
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
  );
}
