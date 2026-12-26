"use client";

import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Drumstick,
  Egg,
  Leaf,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import type { Allergen, DietType } from "@/lib/types";
import { ALLERGEN_OPTIONS, formatINR } from "@/lib/data";

/**
 * Diet badge ALWAYS pairs icon + text (never color alone).
 */
export function DietBadge({ diet }: { diet: DietType }) {
  const map: Record<
    DietType,
    { label: string; icon: React.ReactNode; classes: string }
  > = {
    jain: {
      label: "Jain",
      icon: <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />,
      classes:
        "bg-[var(--status-safe-bg)] text-[var(--status-safe)] border-[var(--status-safe-border)]",
    },
    veg: {
      label: "Veg",
      icon: <Leaf className="h-3.5 w-3.5" aria-hidden="true" />,
      classes:
        "bg-[var(--status-safe-bg)] text-[var(--status-safe)] border-[var(--status-safe-border)]",
    },
    eggetarian: {
      label: "Egg",
      icon: <Egg className="h-3.5 w-3.5" aria-hidden="true" />,
      classes:
        "bg-[var(--status-warn-bg)] text-[var(--status-warn)] border-[var(--status-warn-border)]",
    },
    "non-veg": {
      label: "Non-Veg",
      icon: <Drumstick className="h-3.5 w-3.5" aria-hidden="true" />,
      classes:
        "bg-[var(--status-danger-bg)] text-[var(--status-danger)] border-[var(--status-danger-border)]",
    },
  };
  const cfg = map[diet];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${cfg.classes}`}
    >
      {cfg.icon}
      <span>{cfg.label}</span>
    </span>
  );
}

export function AllergenBadge({
  allergen,
  flagged = false,
}: {
  allergen: Allergen;
  flagged?: boolean;
}) {
  const label =
    ALLERGEN_OPTIONS.find((a) => a.id === allergen)?.label ?? allergen;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        flagged
          ? "bg-[var(--status-danger-bg)] text-[var(--status-danger)] border-[var(--status-danger-border)]"
          : "bg-[var(--status-info-bg)] text-[var(--status-info)] border-[var(--status-info-border)]"
      }`}
    >
      {flagged ? (
        <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span>{flagged ? `Blocked: ${label}` : label}</span>
    </span>
  );
}

export function SafeVerifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-[var(--status-safe-border)] bg-[var(--status-safe-bg)] px-2.5 py-0.5 text-xs font-bold text-[var(--status-safe)]">
      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Safe</span>
    </span>
  );
}

/**
 * Budget meter that shifts colour and icon+text as cart approaches or exceeds budget.
 */
export function BudgetMeter({
  spent,
  budget,
  compact = false,
}: {
  spent: number;
  budget: number;
  compact?: boolean;
}) {
  const pct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
  const isOver = spent > budget;
  const isNear = !isOver && spent >= budget * 0.8;

  const barColor = isOver
    ? "bg-[#C92A2A]"
    : isNear
    ? "bg-[#E68A00]"
    : "bg-[#136F46]";

  const statusText = isOver
    ? `Over by ${formatINR(spent - budget)}`
    : isNear
    ? "Near limit"
    : "Within budget";

  const statusTone = isOver
    ? "text-[var(--status-danger)]"
    : isNear
    ? "text-[var(--status-warn)]"
    : "text-[var(--status-safe)]";

  return (
    <div className="surface-flat rounded-2xl p-3">
      <div className="flex items-center justify-between gap-2 text-xs font-semibold">
        <span className="inline-flex items-center gap-1.5 text-[var(--text-primary)]">
          <Wallet className="h-4 w-4 text-[var(--color-plum)] dark:text-[var(--color-saffron)]" aria-hidden="true" />
          Budget {formatINR(spent)} / {formatINR(budget)}
        </span>
        <span className={`inline-flex items-center gap-1 font-bold ${statusTone}`}>
          {isOver ? (
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
          ) : isNear ? (
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {statusText}
        </span>
      </div>
      <div
        className={`mt-2 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10 ${
          compact ? "h-2" : "h-2.5"
        }`}
        role="progressbar"
        aria-valuenow={spent}
        aria-valuemin={0}
        aria-valuemax={budget}
        aria-label={`Budget used ${formatINR(spent)} of ${formatINR(budget)}`}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ease-out ${barColor}`}
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>
    </div>
  );
}
