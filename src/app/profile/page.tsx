import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/forms/ProfileForm";
import { auth } from "@/lib/auth";
import {
  ensureProfile,
  getProfileForUser,
  logoSrcForProfile,
} from "@/lib/profile";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  await ensureProfile(session.user.id);
  const profile = await getProfileForUser(session.user.id);
  if (!profile) redirect("/login");

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1e4d8c]">
          Branding
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
          Academy profile
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Logo, academy name, phones, and sessions used on every paper.
        </p>
      </div>
      <div className="ui-card p-6">
        <ProfileForm
          initial={{
            academyName: profile.academyName,
            phone1: profile.phone1,
            phone2: profile.phone2 || "",
            logoPath: logoSrcForProfile(profile),
            sessions: profile.sessions,
            profileComplete: profile.profileComplete,
          }}
        />
      </div>
    </div>
  );
}
