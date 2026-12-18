import Link from "next/link";
import { auth, signOut } from "@/lib/auth";

export async function AppShell({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-900">
      {session ? (
        <header className="border-b border-zinc-200 bg-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
            <nav className="flex items-center gap-4 text-sm font-medium">
              <Link href="/" className="text-zinc-900">
                Paper Generator
              </Link>
              <Link href="/papers/new" className="text-zinc-600 hover:text-zinc-900">
                New paper
              </Link>
              <Link href="/profile" className="text-zinc-600 hover:text-zinc-900">
                Profile
              </Link>
            </nav>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/login" });
              }}
            >
              <button
                type="submit"
                className="text-sm text-zinc-600 hover:text-zinc-900"
              >
                Sign out
              </button>
            </form>
          </div>
        </header>
      ) : null}
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}
