import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import {
  ensureProfile,
  getProfileForUser,
  logoSrcForProfile,
} from "@/lib/profile";

export default async function HomePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  await ensureProfile(session.user.id);
  const profile = await getProfileForUser(session.user.id);

  if (!profile?.profileComplete) {
    redirect("/profile");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1e4d8c]">
            Instructor desk
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            Ready to set the next paper
          </h1>
          <p className="mt-2 max-w-xl text-[var(--muted)]">
            {`Signed in as ${session.user.email}. Build MCQs and subjective questions, then download a print-ready PDF.`}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/papers/new" className="ui-btn-primary">
            Create new paper
          </Link>
          <Link href="/profile" className="ui-btn-ghost">
            Edit profile
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[1.3fr_0.7fr]">
        <div className="ui-card p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1e4d8c]">
            Academy branding
          </p>
          <div className="mt-4 flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoSrcForProfile(profile) || "/assets/sample-logo.png"}
              alt="Academy logo"
              className="h-16 w-16 rounded-2xl border border-[var(--line)] bg-white object-contain p-1"
            />
            <div>
              <p className="text-lg font-semibold">{profile.academyName}</p>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {[profile.phone1, profile.phone2].filter(Boolean).join(" · ")}
              </p>
            </div>
          </div>
        </div>
        <div className="ui-card p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1e4d8c]">
            Sessions
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            {profile.sessions.map((s) => (
              <li
                key={s.id}
                className="rounded-xl border border-[var(--line)] bg-white px-3 py-2"
              >
                {s.label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
