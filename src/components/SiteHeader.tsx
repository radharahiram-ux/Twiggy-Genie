"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Sparkles, Sun, Zap, ZapOff } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export interface HeaderUser {
  city?: string | null;
}

export function SiteHeader({ user }: { user?: HeaderUser | null }) {
  const pathname = usePathname();
  const { dark, toggleDark, reducedMotion, toggleReducedMotion } = useTheme();

  const links = user
    ? [
        { href: "/", label: "Overview" },
        { href: "/chat", label: "Genie Chat" },
        { href: "/profile", label: user.city ? `Profile (${user.city})` : "Profile" },
        { href: "/tokens", label: "MCP Tokens" },
        { href: "/app", label: "Prototype" },
        { href: "/design-system", label: "Design System" },
      ]
    : [
        { href: "/", label: "Overview" },
        { href: "/app", label: "Prototype" },
        { href: "/design-system", label: "Design System" },
      ];

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border-glass)] bg-[var(--bg-glass-2)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2.5 rounded-2xl pr-2"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF9F1C] to-[#3B1650] text-white shadow-md">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-base font-extrabold tracking-tight text-[var(--text-primary)]">
              Twiggy Genie
            </span>
            <span className="text-[11px] font-semibold text-[var(--text-muted)]">
              Safe AI Food Ordering
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`inline-flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-semibold transition-colors duration-150 ${
                  active
                    ? "bg-[var(--color-plum)] text-[#FFF6E9] dark:bg-[var(--color-saffron)] dark:text-[#2A1300]"
                    : "text-[var(--text-secondary)] hover:bg-black/5 dark:hover:bg-white/10"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleReducedMotion}
            aria-label={
              reducedMotion
                ? "Enable full motion animations"
                : "Enable reduced motion mode"
            }
            aria-pressed={reducedMotion}
            title={reducedMotion ? "Reduced motion ON" : "Reduced motion OFF"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-glass)] bg-[var(--bg-glass-1)] text-[var(--text-primary)] transition-colors hover:border-[var(--color-saffron)]"
          >
            {reducedMotion ? (
              <ZapOff className="h-4 w-4 text-[var(--color-saffron-hover)] dark:text-[var(--color-saffron)]" aria-hidden="true" />
            ) : (
              <Zap className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleDark}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-glass)] bg-[var(--bg-glass-1)] text-[var(--text-primary)] transition-colors hover:border-[var(--color-saffron)]"
          >
            {dark ? (
              <Sun className="h-4 w-4 text-[#FF9F1C]" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-[#3B1650]" aria-hidden="true" />
            )}
          </button>

          {!user && (
            <Link
              href="/login"
              className="btn-secondary hidden lg:inline-flex text-sm"
            >
              Log in
            </Link>
          )}

          <Link
            href={user ? "/chat" : "/app"}
            className="btn-primary hidden sm:inline-flex text-sm"
          >
            Try the Genie
          </Link>
        </div>
      </div>

      {/* Mobile nav strip */}
      <nav
        aria-label="Mobile"
        className="flex items-center gap-1 overflow-x-auto border-t border-[var(--border-glass)] px-3 py-1.5 md:hidden"
      >
        {links.map((link) => {
          const active =
            link.href === "/"
              ? pathname === "/"
              : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`inline-flex min-h-[40px] shrink-0 items-center rounded-xl px-3.5 text-xs font-bold ${
                active
                  ? "bg-[var(--color-plum)] text-[#FFF6E9] dark:bg-[var(--color-saffron)] dark:text-[#2A1300]"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
        {!user && (
          <Link
            href="/login"
            className="inline-flex min-h-[40px] shrink-0 items-center rounded-xl px-3.5 text-xs font-bold text-[var(--text-secondary)]"
          >
            Log in
          </Link>
        )}
      </nav>
    </header>
  );
}
