"use client";

import React from "react";
import {
  AlertTriangle,
  Moon,
  ShieldCheck,
  Sun,
  User,
  Zap,
  ZapOff,
} from "lucide-react";
import type { Allergen, DietType, UserPreferences } from "@/lib/types";
import { ALLERGEN_OPTIONS, CITIES, DIET_OPTIONS, formatINR } from "@/lib/data";
import { useTheme } from "@/components/ThemeProvider";

interface ProfileScreenProps {
  user: UserPreferences;
  onChange: (next: UserPreferences) => void;
}

export function ProfileScreen({ user, onChange }: ProfileScreenProps) {
  const { dark, toggleDark, reducedMotion, toggleReducedMotion } = useTheme();

  const toggleAllergen = (id: Allergen) => {
    const exists = user.allergens.includes(id);
    onChange({
      ...user,
      allergens: exists
        ? user.allergens.filter((a) => a !== id)
        : [...user.allergens, id],
    });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="glass-layer-2 flex items-center gap-4 rounded-[28px] p-6">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-plum)] text-[#FF9F1C]">
          <User className="h-7 w-7" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--text-primary)]">
            {user.name}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {user.email} · {user.city}
          </p>
        </div>
      </div>

      {/* Accessibility & Appearance */}
      <section className="glass-layer-1 rounded-[28px] p-6">
        <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
          Appearance &amp; motion
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={toggleDark}
            className="surface-flat flex min-h-[64px] items-center justify-between rounded-2xl px-4 text-left hover:border-[var(--color-saffron)]"
          >
            <div>
              <p className="text-sm font-extrabold text-[var(--text-primary)]">
                Color theme
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                {dark ? "Dark charcoal active" : "Warm cream active"}
              </p>
            </div>
            {dark ? (
              <Sun className="h-5 w-5 text-[#FF9F1C]" aria-hidden="true" />
            ) : (
              <Moon className="h-5 w-5 text-[#3B1650]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleReducedMotion}
            className="surface-flat flex min-h-[64px] items-center justify-between rounded-2xl px-4 text-left hover:border-[var(--color-saffron)]"
          >
            <div>
              <p className="text-sm font-extrabold text-[var(--text-primary)]">
                Reduced motion
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                {reducedMotion ? "Static images & instant states" : "Full spring & 3D motion"}
              </p>
            </div>
            {reducedMotion ? (
              <ZapOff className="h-5 w-5 text-[#E68A00]" aria-hidden="true" />
            ) : (
              <Zap className="h-5 w-5 text-[var(--status-safe)]" aria-hidden="true" />
            )}
          </button>
        </div>
      </section>

      {/* Guardrail preferences */}
      <section className="glass-layer-1 rounded-[28px] p-6 space-y-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[var(--status-safe)]" aria-hidden="true" />
          <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
            Active server guardrails
          </h2>
        </div>

        <div>
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Diet rule
          </label>
          <div className="flex flex-wrap gap-2">
            {DIET_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={user.diet === opt.id}
                onClick={() => onChange({ ...user, diet: opt.id as DietType })}
                className={`min-h-[44px] rounded-2xl px-4 text-sm font-bold border transition-colors ${
                  user.diet === opt.id
                    ? "bg-[var(--color-plum)] text-[#FFF6E9] border-[var(--color-plum)] dark:bg-[var(--color-saffron)] dark:text-[#2A1300]"
                    : "bg-[var(--bg-flat)] text-[var(--text-primary)] border-[var(--border-strong)]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Allergen blocklist
          </label>
          <div className="flex flex-wrap gap-2">
            {ALLERGEN_OPTIONS.map((item) => {
              const selected = user.allergens.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleAllergen(item.id)}
                  className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border px-3.5 text-xs font-bold ${
                    selected
                      ? "border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] text-[var(--status-danger)]"
                      : "border-[var(--border-strong)] bg-[var(--bg-flat)] text-[var(--text-primary)]"
                  }`}
                >
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-city"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
            >
              City
            </label>
            <select
              id="profile-city"
              value={user.city}
              onChange={(e) => onChange({ ...user, city: e.target.value })}
              className="min-h-[46px] w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-flat)] px-3.5 text-sm font-semibold"
            >
              {CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="profile-budget"
              className="mb-1.5 flex justify-between text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
            >
              <span>Meal budget</span>
              <span className="text-[var(--text-primary)]">
                {formatINR(user.budget)}
              </span>
            </label>
            <input
              id="profile-budget"
              type="range"
              min={250}
              max={3500}
              step={50}
              value={user.budget}
              onChange={(e) =>
                onChange({ ...user, budget: Number(e.target.value) })
              }
              className="mt-3 w-full accent-[#FF9F1C]"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
