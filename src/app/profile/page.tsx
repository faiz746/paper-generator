import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/forms/ProfileForm";
import { auth } from "@/lib/auth";
import { ensureProfile, getProfileForUser } from "@/lib/profile";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  await ensureProfile(session.user.id);
  const profile = await getProfileForUser(session.user.id);
  if (!profile) redirect("/login");

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Branding profile
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          Logo, academy name, phones, and sessions used on every paper.
        </p>
      </div>
      <div className="rounded-xl border border-zinc-200 bg-white p-6">
        <ProfileForm
          initial={{
            academyName: profile.academyName,
            phone1: profile.phone1,
            phone2: profile.phone2 || "",
            logoPath: profile.logoPath,
            sessions: profile.sessions,
            profileComplete: profile.profileComplete,
          }}
        />
      </div>
    </div>
  );
}
