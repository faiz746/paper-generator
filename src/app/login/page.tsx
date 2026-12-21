import { Suspense } from "react";
import { LoginForm } from "@/components/forms/LoginForm";

export default function LoginPage() {
  return (
    <div className="mx-auto grid min-h-[70vh] max-w-5xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1e4d8c]">
          Instructor access
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">
          Create papers without fighting Word.
        </h1>
        <p className="mt-3 max-w-md text-[var(--muted)]">
          Sign in, set your academy branding once, then type questions and
          download a print-ready PDF.
        </p>
      </div>
      <div className="ui-card p-7">
        <h2 className="text-xl font-semibold">Sign in</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Use your instructor account to continue.
        </p>
        <div className="mt-6">
          <Suspense fallback={<p className="text-sm text-zinc-500">Loading…</p>}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
