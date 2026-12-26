"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ShieldAlert,
  Terminal,
} from "lucide-react";
import type { ToolTraceStep } from "@/lib/types";

export function ToolTrace({ steps }: { steps: ToolTraceStep[] }) {
  const [open, setOpen] = useState(false);

  const blockedCount = steps.filter((s) => s.status === "blocked").length;

  return (
    <div className="surface-flat mt-3 overflow-hidden rounded-2xl">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex min-h-[44px] w-full items-center justify-between gap-2 px-3.5 py-2 text-left text-xs font-semibold text-[var(--text-secondary)] hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"
      >
        <span className="inline-flex items-center gap-2">
          <Terminal className="h-3.5 w-3.5 text-[var(--color-plum)] dark:text-[var(--color-saffron)]" aria-hidden="true" />
          <span>Server guardrail trace</span>
          <span className="rounded-full bg-[var(--status-info-bg)] px-2 py-0.5 text-[11px] font-bold text-[var(--status-info)]">
            {steps.length} checks
          </span>
          {blockedCount > 0 && (
            <span className="rounded-full bg-[var(--status-danger-bg)] px-2 py-0.5 text-[11px] font-bold text-[var(--status-danger)]">
              {blockedCount} blocked
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="border-t border-[var(--border-flat)] px-3.5 py-3">
          <ol className="space-y-2.5">
            {steps.map((step) => (
              <li
                key={step.id}
                className="flex items-start justify-between gap-3 text-xs"
              >
                <div className="flex items-start gap-2">
                  {step.status === "pass" ? (
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-safe)]"
                      aria-hidden="true"
                    />
                  ) : step.status === "blocked" ? (
                    <ShieldAlert
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-danger)]"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-warn)]"
                      aria-hidden="true"
                    />
                  )}
                  <div>
                    <p className="font-mono font-bold text-[var(--text-primary)]">
                      {step.tool}
                    </p>
                    <p className="text-[var(--text-secondary)]">{step.summary}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                      {step.detail}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-[var(--text-muted)]">
                  {step.durationMs}ms
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
