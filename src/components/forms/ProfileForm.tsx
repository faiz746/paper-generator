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
        <p className="rounded border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Complete your branding profile before creating papers. Required:
          academy name, at least one phone, and at least one session.
        </p>
      ) : null}

      {error ? (
        <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {message}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-zinc-700 sm:col-span-2">
          Academy name
          <input
            className="mt-1 w-full rounded border border-zinc-300 px-3 py-2"
            value={academyName}
            onChange={(e) => setAcademyName(e.target.value)}
            required
          />
        </label>
        <label className="block text-sm font-medium text-zinc-700">
          Phone 1
          <input
            className="mt-1 w-full rounded border border-zinc-300 px-3 py-2"
            value={phone1}
            onChange={(e) => setPhone1(e.target.value)}
            required
          />
        </label>
        <label className="block text-sm font-medium text-zinc-700">
          Phone 2 (optional)
          <input
            className="mt-1 w-full rounded border border-zinc-300 px-3 py-2"
            value={phone2}
            onChange={(e) => setPhone2(e.target.value)}
          />
        </label>
      </div>

      <div>
        <p className="text-sm font-medium text-zinc-700">Logo</p>
        <div className="mt-2 flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoPath || "/assets/sample-logo.png"}
            alt="Logo preview"
            className="h-16 w-16 rounded border border-zinc-200 object-contain bg-white"
          />
          <input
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
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-zinc-700">Sessions</p>
        <ul className="mt-2 space-y-2">
          {sessions.map((s) => (
            <li
              key={s.id}
              className="flex items-center justify-between rounded border border-zinc-200 px-3 py-2 text-sm"
            >
              <span>{s.label}</span>
              <button
                type="button"
                className="text-red-600 hover:underline"
                onClick={() => removeSession(s.id)}
              >
                Remove
              </button>
            </li>
          ))}
          {sessions.length === 0 ? (
            <li className="text-sm text-zinc-500">No sessions yet.</li>
          ) : null}
        </ul>
        <div className="mt-3 flex gap-2">
          <input
            className="flex-1 rounded border border-zinc-300 px-3 py-2 text-sm"
            placeholder="e.g. Winter Session 2026-27"
            value={newSession}
            onChange={(e) => setNewSession(e.target.value)}
          />
          <button
            type="button"
            onClick={addSession}
            className="rounded border border-zinc-300 px-3 py-2 text-sm hover:bg-zinc-50"
          >
            Add
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="rounded bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
      >
        {saving ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}
