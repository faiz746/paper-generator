import Link from "next/link";
import { auth, signOut } from "@/lib/auth";
import { AppNav } from "@/components/AppNav";

export async function AppShell({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <div className="min-h-screen text-[var(--ink)]">
      {session ? (
        <header className="sticky top-0 z-20 border-b border-white/10 bg-[#1e4d8c] text-white shadow-[0_8px_24px_rgba(22,58,107,0.18)]">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div className="flex min-w-0 flex-wrap items-center gap-3 sm:gap-5">
              <Link href="/" className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-sm font-bold tracking-wide">
                  PG
                </span>
                <span className="hidden sm:block">
                  <span className="block text-sm font-semibold leading-tight">
                    Paper Generator
                  </span>
                  <span className="block text-[11px] text-white/70">
                    Print-ready exam papers
                  </span>
                </span>
              </Link>
              <AppNav />
            </div>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/login" });
              }}
            >
              <button
                type="submit"
                className="rounded-full border border-white/20 px-3 py-1.5 text-sm text-white/85 hover:bg-white/10"
              >
                Sign out
              </button>
            </form>
          </div>
        </header>
      ) : null}
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
