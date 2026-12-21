import { redirect } from "next/navigation";
import { PaperForm } from "@/components/forms/PaperForm";
import { auth } from "@/lib/auth";
import { ensureProfile, getProfileForUser } from "@/lib/profile";

export default async function NewPaperPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  await ensureProfile(session.user.id);
  const profile = await getProfileForUser(session.user.id);
  if (!profile?.profileComplete) redirect("/profile");

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1e4d8c]">
          Paper builder
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">New paper</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Enter class details, add MCQs and subjective questions, then preview
          or download a Legal-size PDF.
        </p>
      </div>
      <div className="ui-card p-6">
        <PaperForm sessions={profile.sessions} />
      </div>
    </div>
  );
}
