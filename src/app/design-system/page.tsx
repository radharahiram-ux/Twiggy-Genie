"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  SearchX,
  ShieldAlert,
  ShoppingBag,
  Store,
  WifiOff,
} from "lucide-react";
import type { GenieState } from "@/lib/types";
import { DEFAULT_USER, SAMPLE_DISHES } from "@/lib/data";
import { GenieMascot } from "@/components/GenieMascot";
import {
  AllergenBadge,
  BudgetMeter,
  DietBadge,
  SafeVerifiedBadge,
} from "@/components/Badges";
import { DishCard } from "@/components/DishCard";
import { ToolTrace } from "@/components/ToolTrace";

const COLOR_TOKENS = [
  { name: "Plum Primary", token: "--color-plum", hex: "#3B1650", fg: "#FFF6E9" },
  { name: "Saffron Accent", token: "--color-saffron", hex: "#FF9F1C", fg: "#2A1300" },
  { name: "Cream Canvas", token: "--color-cream", hex: "#FFF6E9", fg: "#240C33" },
  { name: "Charcoal Dark", token: "--bg-canvas (dark)", hex: "#140E1A", fg: "#FFF6E9" },
  { name: "Safe Green", token: "--status-safe", hex: "#136F46", fg: "#FFFFFF" },
  { name: "Warn Amber", token: "--status-warn", hex: "#8A4B00", fg: "#FFFFFF" },
  { name: "Block Crimson", token: "--status-danger", hex: "#9B1C1C", fg: "#FFFFFF" },
];

export default function DesignSystemPage() {
  const [mascotState, setMascotState] = useState<GenieState>("idle");
  const [demoSpend, setDemoSpend] = useState(740);

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 pb-20 pt-8 sm:px-6">
      {/* Header */}
      <div className="glass-layer-2 flex flex-wrap items-center justify-between gap-4 rounded-[32px] p-6 sm:p-8">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-[var(--color-saffron-hover)] dark:text-[var(--color-saffron)]">
            Genie Lamp Glass · Tokens &amp; Library
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
            Twiggy Genie Design System
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
            Reusable components, WCAG AA color tokens, 8px spacing grid, motion
            curves, and all 8 required empty/error/guardrail states.
          </p>
        </div>
        <Link href="/app" className="btn-primary">
          Open Prototype
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Color tokens */}
      <section>
        <h2 className="text-2xl font-extrabold text-[var(--text-primary)]">
          1. Color Tokens
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {COLOR_TOKENS.map((c) => (
            <div
              key={c.name}
              className="overflow-hidden rounded-3xl border border-[var(--border-glass)] shadow-[var(--shadow-1)]"
            >
              <div
                className="flex h-24 items-end justify-between p-4 font-mono text-xs font-bold"
                style={{ backgroundColor: c.hex, color: c.fg }}
              >
                <span>{c.hex}</span>
                <span>AA</span>
              </div>
              <div className="bg-[var(--bg-flat)] p-3.5">
                <p className="text-sm font-extrabold text-[var(--text-primary)]">
                  {c.name}
                </p>
                <p className="font-mono text-[11px] text-[var(--text-muted)]">
                  {c.token}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Depth Layers + Flat Safety Surface */}
      <section>
        <h2 className="text-2xl font-extrabold text-[var(--text-primary)]">
          2. Three Glass Layers &amp; Flat Safety Surface
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-4">
          <div className="glass-layer-1 rounded-3xl p-5">
            <p className="font-mono text-xs font-bold text-[var(--text-muted)]">
              .glass-layer-1
            </p>
            <p className="mt-2 text-sm font-bold">Ambient backdrop &amp; sections</p>
          </div>
          <div className="glass-layer-2 rounded-3xl p-5">
            <p className="font-mono text-xs font-bold text-[var(--text-muted)]">
              .glass-layer-2
            </p>
            <p className="mt-2 text-sm font-bold">Dish cards, chat &amp; live cart</p>
          </div>
          <div className="glass-layer-3 rounded-3xl p-5">
            <p className="font-mono text-xs font-bold text-[var(--text-muted)]">
              .glass-layer-3
            </p>
            <p className="mt-2 text-sm font-bold">Modals, bottom sheets &amp; CTAs</p>
          </div>
          <div className="surface-flat rounded-3xl p-5">
            <p className="font-mono text-xs font-bold text-[var(--status-safe)]">
              .surface-flat
            </p>
            <p className="mt-2 text-sm font-bold">
              Bills, warnings &amp; confirm buttons (flat &amp; still)
            </p>
          </div>
        </div>
      </section>

      {/* Genie Mascot State Tester */}
      <section>
        <h2 className="text-2xl font-extrabold text-[var(--text-primary)]">
          3. Genie Mascot States
        </h2>
        <div className="glass-layer-2 mt-4 flex flex-col items-center gap-6 rounded-[28px] p-6 sm:flex-row">
          <GenieMascot state={mascotState} size={136} />
          <div className="flex-1 space-y-3">
            <p className="text-sm text-[var(--text-secondary)]">
              Switch states to preview gentle float, thinking pose, success hop,
              and warning shield. Automatically becomes static in reduced-motion
              mode.
            </p>
            <div className="flex flex-wrap gap-2">
              {(["idle", "thinking", "success", "warning"] as GenieState[]).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    aria-pressed={mascotState === st}
                    onClick={() => setMascotState(st)}
                    className={`min-h-[44px] rounded-2xl px-4 text-sm font-bold capitalize border ${
                      mascotState === st
                        ? "bg-[var(--color-plum)] text-[#FFF6E9] border-[var(--color-plum)] dark:bg-[var(--color-saffron)] dark:text-[#2A1300]"
                        : "bg-[var(--bg-flat)] text-[var(--text-primary)] border-[var(--border-strong)]"
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Spacing, Type & Motion Tokens */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="glass-layer-1 rounded-[28px] p-6">
          <h2 className="text-xl font-extrabold text-[var(--text-primary)]">
            4. 8px Spacing Grid
          </h2>
          <div className="mt-4 space-y-3">
            {[
              { name: "space-1", px: 8 },
              { name: "space-2", px: 16 },
              { name: "space-3", px: 24 },
              { name: "space-4", px: 32 },
              { name: "space-6", px: 48 },
              { name: "space-8", px: 64 },
            ].map((s) => (
              <div key={s.name} className="flex items-center gap-3 text-xs font-mono">
                <span className="w-20 text-[var(--text-muted)]">{s.name}</span>
                <div
                  className="h-4 rounded-md bg-[var(--color-saffron)]"
                  style={{ width: s.px * 2.5 }}
                />
                <span className="font-bold">{s.px}px</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-layer-1 rounded-[28px] p-6">
          <h2 className="text-xl font-extrabold text-[var(--text-primary)]">
            5. Motion &amp; Controls
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
            <li>
              <strong>UI transitions:</strong> 150ms–300ms (fast 150ms, base 220ms, slow 300ms)
            </li>
            <li>
              <strong>3D physics:</strong> Spring curve{" "}
              <code className="font-mono text-xs">cubic-bezier(0.34, 1.56, 0.64, 1)</code>
            </li>
            <li>
              <strong>Touch targets:</strong> Minimum 44px height on every control
            </li>
          </ul>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <button type="button" className="btn-primary text-sm">
              Primary Action
            </button>
            <button type="button" className="btn-plum text-sm">
              Plum Action
            </button>
            <button type="button" className="btn-secondary text-sm">
              Secondary
            </button>
            <button type="button" className="btn-flat-confirm text-sm">
              Flat Confirm
            </button>
          </div>
        </div>
      </section>

      {/* Badges + Budget Meter + Tool Trace */}
      <section className="space-y-4">
        <h2 className="text-2xl font-extrabold text-[var(--text-primary)]">
          6. Badges, Budget Meter &amp; Tool Trace
        </h2>
        <div className="glass-layer-1 rounded-[28px] p-6 space-y-5">
          <div className="flex flex-wrap gap-2">
            <DietBadge diet="jain" />
            <DietBadge diet="veg" />
            <DietBadge diet="eggetarian" />
            <DietBadge diet="non-veg" />
            <SafeVerifiedBadge />
            <AllergenBadge allergen="dairy" />
            <AllergenBadge allergen="peanuts" flagged />
          </div>

          <div className="max-w-md space-y-2">
            <BudgetMeter spent={demoSpend} budget={900} />
            <input
              type="range"
              min={0}
              max={1300}
              value={demoSpend}
              onChange={(e) => setDemoSpend(Number(e.target.value))}
              aria-label="Preview budget meter spend"
              className="w-full accent-[#FF9F1C]"
            />
          </div>

          <ToolTrace
            steps={[
              {
                id: "ds-1",
                tool: "guardrail.verify_allergens",
                status: "blocked",
                durationMs: 48,
                summary: "Blocked Crushed Peanut Pad Thai",
                detail: "matched_allergen=peanuts",
              },
              {
                id: "ds-2",
                tool: "catalog.find_safe_swap",
                status: "pass",
                durationMs: 84,
                summary: "Suggested Saffron Malai Paneer Bowl",
                detail: "all_rules_pass=true",
              },
            ]}
          />
        </div>
      </section>

      {/* ALL 8 REQUIRED STATES GALLERY */}
      <section>
        <h2 className="text-2xl font-extrabold text-[var(--text-primary)]">
          7. All 8 Required States
        </h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Every state explains what happened and offers a clear next step.
        </p>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {/* 1. Empty Cart */}
          <div className="surface-flat rounded-3xl p-5">
            <p className="text-xs font-extrabold uppercase text-[var(--text-muted)]">
              State 1 · Empty cart
            </p>
            <div className="mt-3 flex items-start gap-3">
              <ShoppingBag className="h-6 w-6 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
              <div>
                <p className="text-sm font-extrabold">Your cart is empty</p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Ask Twiggy Genie for a meal or tap Add on any verified-safe dish.
                </p>
                <Link href="/app?screen=chat" className="btn-secondary mt-3 min-h-[40px] text-xs">
                  Browse safe dishes
                </Link>
              </div>
            </div>
          </div>

          {/* 2. Loading */}
          <div className="surface-flat rounded-3xl p-5">
            <p className="text-xs font-extrabold uppercase text-[var(--text-muted)]">
              State 2 · Loading (skeleton)
            </p>
            <div className="mt-3 space-y-2.5">
              <div className="skeleton h-4 w-2/3 rounded-full" />
              <div className="skeleton h-4 w-1/2 rounded-full" />
              <div className="skeleton h-12 w-full rounded-2xl" />
            </div>
          </div>

          {/* 3. Network Error */}
          <div className="surface-flat rounded-3xl border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] p-5 text-[var(--status-danger)]">
            <p className="text-xs font-extrabold uppercase">
              State 3 · Network error
            </p>
            <div className="mt-3 flex items-start gap-3">
              <WifiOff className="h-6 w-6 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-extrabold">Guardrail service unreachable</p>
                <p className="mt-1 text-xs">
                  Fail-closed mode hides unverified dishes until connection returns.
                </p>
                <button type="button" className="btn-secondary mt-3 min-h-[40px] text-xs">
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Retry
                </button>
              </div>
            </div>
          </div>

          {/* 4. Restaurant Closed */}
          <div className="surface-flat rounded-3xl border-[var(--status-warn-border)] bg-[var(--status-warn-bg)] p-5 text-[var(--status-warn)]">
            <p className="text-xs font-extrabold uppercase">
              State 4 · Restaurant closed
            </p>
            <div className="mt-3 flex items-start gap-3">
              <Store className="h-6 w-6 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-extrabold">Bombay Brass is closed</p>
                <p className="mt-1 text-xs">
                  Opens at 7:00 PM. Ordering is paused until kitchen hours resume.
                </p>
                <Link href="/app?screen=chat" className="btn-secondary mt-3 min-h-[40px] text-xs">
                  Show open kitchens
                </Link>
              </div>
            </div>
          </div>

          {/* 5. Dish Blocked for Allergen or Diet */}
          <div className="surface-flat rounded-3xl border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] p-5 text-[var(--status-danger)]">
            <p className="text-xs font-extrabold uppercase">
              State 5 · Dish blocked (allergen/diet)
            </p>
            <div className="mt-3 flex items-start gap-3">
              <ShieldAlert className="h-6 w-6 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-extrabold">Blocked: Contains Peanuts</p>
                <p className="mt-1 text-xs">
                  Cannot be added because peanuts are on your server blocklist.
                </p>
                <Link href="/app?screen=chat" className="btn-secondary mt-3 min-h-[40px] text-xs">
                  Find a safe swap
                </Link>
              </div>
            </div>
          </div>

          {/* 6. Over Budget */}
          <div className="surface-flat rounded-3xl p-5">
            <p className="mb-3 text-xs font-extrabold uppercase text-[var(--text-muted)]">
              State 6 · Over budget
            </p>
            <BudgetMeter spent={1180} budget={900} />
            <p className="mt-2 text-xs text-[var(--text-secondary)]">
              Remove an item or adjust your ₹ budget preference in Profile.
            </p>
          </div>

          {/* 7. Expired or Used Confirmation */}
          <div className="surface-flat rounded-3xl border-[var(--status-warn-border)] bg-[var(--status-warn-bg)] p-5 text-[var(--status-warn)]">
            <p className="text-xs font-extrabold uppercase">
              State 7 · Expired / used confirmation
            </p>
            <div className="mt-3 flex items-start gap-3">
              <AlertTriangle className="h-6 w-6 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-extrabold">Confirmation token expired</p>
                <p className="mt-1 text-xs">
                  Tokens expire after 5 minutes to prevent stale prices or replay.
                </p>
                <Link href="/app?screen=confirmation" className="btn-secondary mt-3 min-h-[40px] text-xs">
                  Refresh quote
                </Link>
              </div>
            </div>
          </div>

          {/* 8. No Results */}
          <div className="surface-flat rounded-3xl p-5">
            <p className="text-xs font-extrabold uppercase text-[var(--text-muted)]">
              State 8 · No results
            </p>
            <div className="mt-3 flex items-start gap-3">
              <SearchX className="h-6 w-6 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
              <div>
                <p className="text-sm font-extrabold">No safe dishes matched</p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Guardrails were not relaxed. Try a broader search or different cuisine.
                </p>
                <Link href="/app?screen=chat" className="btn-secondary mt-3 min-h-[40px] text-xs">
                  Show popular safe picks
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Dish Card reference */}
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <DishCard dish={SAMPLE_DISHES[0]} user={DEFAULT_USER} />
          <DishCard dish={SAMPLE_DISHES[2]} user={DEFAULT_USER} />
        </div>
      </section>
    </div>
  );
}
