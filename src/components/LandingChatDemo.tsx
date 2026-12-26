"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { GenieMascot } from "@/components/GenieMascot";
import { DietBadge, SafeVerifiedBadge } from "@/components/Badges";
import { useTheme } from "@/components/ThemeProvider";

const DEMO_STEPS = [
  { label: "Asking", genieState: "idle" as const },
  { label: "Checking guardrails", genieState: "thinking" as const },
  { label: "Allergen blocked", genieState: "warning" as const },
  { label: "Safe pick ready", genieState: "success" as const },
];

export function LandingChatDemo() {
  const { reducedMotion } = useTheme();
  const [step, setStep] = useState(reducedMotion ? 3 : 0);

  useEffect(() => {
    if (reducedMotion) {
      setStep(3);
      return;
    }
    const timer = window.setInterval(() => {
      setStep((prev) => (prev + 1) % DEMO_STEPS.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const current = DEMO_STEPS[step];

  return (
    <div className="glass-layer-2 relative rounded-3xl p-4 sm:p-5">
      {/* Window header */}
      <div className="mb-4 flex items-center justify-between border-b border-[var(--border-glass)] pb-3">
        <div className="flex items-center gap-2.5">
          <GenieMascot state={current.genieState} size={42} />
          <div>
            <p className="text-sm font-extrabold text-[var(--text-primary)]">
              Live Genie Demo
            </p>
            <p className="text-xs font-semibold text-[var(--text-muted)]">
              {current.label} · Veg · No peanuts
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1" role="tablist" aria-label="Demo step selector">
          {DEMO_STEPS.map((item, idx) => (
            <button
              key={item.label}
              type="button"
              role="tab"
              aria-selected={idx === step}
              aria-label={`Show step ${idx + 1}: ${item.label}`}
              onClick={() => setStep(idx)}
              className={`h-2.5 rounded-full transition-all duration-200 ${
                idx === step
                  ? "w-6 bg-[var(--color-saffron)]"
                  : "w-2.5 bg-[var(--color-plum)]/25 dark:bg-white/25"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Chat bubbles */}
      <div className="space-y-3 min-h-[270px]">
        {/* User message */}
        <div className="flex justify-end">
          <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[var(--color-plum)] px-4 py-2.5 text-sm font-medium text-[#FFF6E9] shadow-sm">
            Something comforting and creamy under ₹450 tonight. No peanuts!
          </div>
        </div>

        {/* Step 1+: Thinking guardrail trace */}
        {step >= 1 && (
          <div className="surface-flat rounded-2xl px-3.5 py-2.5 text-xs">
            <div className="flex items-center gap-2 font-bold text-[var(--text-primary)]">
              <ShieldCheck className="h-4 w-4 text-[var(--status-safe)]" aria-hidden="true" />
              <span>Server guardrails checked in 148ms</span>
            </div>
            <p className="mt-1 text-[var(--text-secondary)]">
              Diet: Veg · Allergens: Peanuts, Shellfish · Budget ceiling: ₹450
            </p>
          </div>
        )}

        {/* Step 2+: Blocked allergen dish notice */}
        {step >= 2 && (
          <div
            role="status"
            className="surface-flat rounded-2xl border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] px-3.5 py-2.5 text-xs text-[var(--status-danger)]"
          >
            <div className="flex items-center gap-2 font-bold">
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Blocked: Crushed Peanut Pad Thai (₹420)</span>
            </div>
            <p className="mt-0.5">
              Excluded automatically — contains peanuts on your blocklist.
            </p>
          </div>
        )}

        {/* Step 3: Safe dish card + explicit confirm note */}
        {step >= 3 && (
          <div className="glass-layer-3 rounded-2xl p-3.5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <DietBadge diet="veg" />
                  <SafeVerifiedBadge />
                </div>
                <p className="mt-2 text-sm font-extrabold text-[var(--text-primary)]">
                  Saffron Malai Paneer Bowl
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Amber Kitchen · 26 mins · Peanut-free
                </p>
              </div>
              <div className="text-right">
                <p className="text-base font-extrabold text-[var(--text-primary)]">
                  ₹380
                </p>
                <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[var(--status-safe)]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Safe fit
                </span>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-[var(--border-glass)] pt-2.5">
              <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                Never placed until you tap Confirm
              </span>
              <Link
                href="/app?screen=chat"
                className="inline-flex items-center gap-1 text-xs font-extrabold text-[var(--color-plum)] hover:underline dark:text-[var(--color-saffron)]"
              >
                Try live
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}

        {step === 0 && (
          <div className="flex items-center gap-2 rounded-2xl bg-[var(--bg-glass-1)] px-3.5 py-3 text-xs font-semibold text-[var(--text-muted)]">
            <Sparkles className="h-4 w-4 text-[var(--color-saffron)]" aria-hidden="true" />
            <span>Summoning your safe menu options</span>
            <span className="animate-cursor font-mono">|</span>
          </div>
        )}
      </div>
    </div>
  );
}
