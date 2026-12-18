import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ensureProfile, getProfileForUser } from "@/lib/profile";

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
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-zinc-600">
          Signed in as {session.user.email}. Create a print-ready PDF paper for
          your class.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link
          href="/papers/new"
          className="rounded bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800"
        >
          Create new paper
        </Link>
        <Link
          href="/profile"
          className="rounded border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium hover:bg-zinc-50"
        >
          Edit profile
        </Link>
      </div>
      <div className="rounded border border-zinc-200 bg-white p-4 text-sm text-zinc-700">
        <p className="font-medium">{profile.academyName}</p>
        <p className="mt-1">
          {[profile.phone1, profile.phone2].filter(Boolean).join(" · ")}
        </p>
        <p className="mt-1 text-zinc-500">
          Sessions: {profile.sessions.map((s) => s.label).join(", ")}
        </p>
      </div>
    </div>
  );
}
