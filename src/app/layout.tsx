import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Twiggy Genie — AI Food Ordering",
  description: "Safe, guardrail-enforced food ordering via Genie chat or MCP.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let user = null;
  try {
    user = await getSessionUser();
  } catch {
    // Allow rendering even if DB is not yet configured locally
  }

  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
            <Link
              href="/"
              className="flex items-center gap-2 text-lg font-bold tracking-tight text-stone-900"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-orange-600 text-sm font-bold text-white">
                TG
              </span>
              <span>Twiggy Genie</span>
            </Link>

            <nav className="flex items-center gap-4 text-sm font-medium text-stone-700">
              <Link href="/" className="hover:text-orange-600">
                Home
              </Link>
              {user ? (
                <>
                  <Link href="/chat" className="text-orange-600 hover:text-orange-700">
                    Genie Chat
                  </Link>
                  <Link href="/profile" className="hover:text-orange-600">
                    Profile ({user.city})
                  </Link>
                  <Link href="/tokens" className="hover:text-orange-600">
                    MCP Tokens
                  </Link>
                </>
              ) : (
                <Link
                  href="/login"
                  className="rounded-lg bg-orange-600 px-3 py-1.5 text-white hover:bg-orange-700"
                >
                  Log in / Sign up
                </Link>
              )}
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
