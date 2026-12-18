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
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">New paper</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Fill MCQs and subjective questions, then download a Legal-size PDF.
        </p>
      </div>
      <div className="rounded-xl border border-zinc-200 bg-white p-6">
        <PaperForm sessions={profile.sessions} />
      </div>
    </div>
  );
}
