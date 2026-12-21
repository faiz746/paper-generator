"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type SessionItem = { id: string; label: string };

type Props = {
  initial: {
    academyName: string;
    phone1: string;
    phone2: string;
    logoPath: string | null;
    sessions: SessionItem[];
    profileComplete: boolean;
  };
};

export function ProfileForm({ initial }: Props) {
  const router = useRouter();
  const [academyName, setAcademyName] = useState(initial.academyName);
  const [phone1, setPhone1] = useState(initial.phone1);
  const [phone2, setPhone2] = useState(initial.phone2 || "");
  const [logoPath, setLogoPath] = useState(initial.logoPath);
  const [sessions, setSessions] = useState(initial.sessions);
  const [newSession, setNewSession] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function uploadLogo(file: File) {
    const body = new FormData();
    body.append("file", file);
    const res = await fetch("/api/profile/logo", { method: "POST", body });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || "Logo upload failed");
    }
    const data = await res.json();
    setLogoPath(data.logoPath);
  }

  async function addSession() {
    const label = newSession.trim();
    if (!label) return;
    const res = await fetch("/api/profile/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Could not add session");
      return;
    }
    const created = await res.json();
    setSessions((s) => [...s, created]);
    setNewSession("");
    setError("");
  }

  async function removeSession(id: string) {
    const res = await fetch(`/api/profile/sessions?id=${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setError("Could not remove session");
      return;
    }
    setSessions((s) => s.filter((x) => x.id !== id));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ academyName, phone1, phone2 }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Save failed");
      return;
    }
    const data = await res.json();
    setMessage(
      data.profileComplete
        ? "Profile saved. You can create papers now."
        : "Saved. Add academy name, phone, and at least one session to continue."
    );
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {!initial.profileComplete ? (
        <p className="ui-alert border border-amber-200 bg-amber-50 text-amber-950">
          Complete your branding profile before creating papers. Required:
          academy name, at least one phone, and at least one session.
        </p>
      ) : null}

      {error ? (
        <p className="ui-alert border border-red-200 bg-red-50 text-red-700">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="ui-alert border border-emerald-200 bg-emerald-50 text-emerald-800">
          {message}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="ui-label sm:col-span-2">
          Academy name
          <input
            className="ui-input"
            value={academyName}
            onChange={(e) => setAcademyName(e.target.value)}
            required
          />
        </label>
        <label className="ui-label">
          Phone 1
          <input
            className="ui-input"
            value={phone1}
            onChange={(e) => setPhone1(e.target.value)}
            required
          />
        </label>
        <label className="ui-label">
          Phone 2 (optional)
          <input
            className="ui-input"
            value={phone2}
            onChange={(e) => setPhone2(e.target.value)}
          />
        </label>
      </div>

      <div className="rounded-2xl border border-[var(--line)] bg-white p-4">
        <p className="ui-label">Logo</p>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoPath || "/assets/sample-logo.png"}
            alt="Logo preview"
            className="h-20 w-20 rounded-2xl border border-[var(--line)] bg-[#faf7f1] object-contain p-1"
          />
          <label className="ui-btn-ghost cursor-pointer">
            Upload logo
            <input
              className="sr-only"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  await uploadLogo(file);
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Upload failed");
                }
              }}
            />
          </label>
        </div>
      </div>

      <div>
        <p className="ui-label">Sessions</p>
        <ul className="mt-2 space-y-2">
          {sessions.map((s) => (
            <li
              key={s.id}
              className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-white px-3 py-2 text-sm"
            >
              <span>{s.label}</span>
              <button
                type="button"
                className="ui-btn-danger"
                onClick={() => removeSession(s.id)}
              >
                Remove
              </button>
            </li>
          ))}
          {sessions.length === 0 ? (
            <li className="text-sm text-[var(--muted)]">No sessions yet.</li>
          ) : null}
        </ul>
        <div className="mt-3 flex gap-2">
          <input
            className="ui-input mt-0 flex-1"
            placeholder="e.g. Winter Session 2026-27"
            value={newSession}
            onChange={(e) => setNewSession(e.target.value)}
          />
          <button type="button" onClick={addSession} className="ui-btn-ghost">
            Add
          </button>
        </div>
      </div>

      <button type="submit" disabled={saving} className="ui-btn-primary">
        {saving ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}
