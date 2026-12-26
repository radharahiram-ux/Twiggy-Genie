"use client";

import React from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  MapPin,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import type { Allergen, DietType, UserPreferences } from "@/lib/types";
import { ALLERGEN_OPTIONS, CITIES, DIET_OPTIONS, formatINR } from "@/lib/data";
import { GenieMascot } from "@/components/GenieMascot";

interface OnboardingScreenProps {
  user: UserPreferences;
  onChange: (next: UserPreferences) => void;
  onContinue: () => void;
}

export function OnboardingScreen({
  user,
  onChange,
  onContinue,
}: OnboardingScreenProps) {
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
      <div className="glass-layer-2 flex flex-col items-start gap-4 rounded-[28px] p-6 sm:flex-row sm:items-center">
        <GenieMascot state="idle" size={76} />
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--color-saffron-hover)] dark:text-[var(--color-saffron)]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Server-Enforced Preferences
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
            Tell the Genie your safety rules
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            These rules lock into the backend guardrail layer. You can update
            them anytime from Profile.
          </p>
        </div>
      </div>

      {/* Diet */}
      <section className="glass-layer-1 rounded-[28px] p-6">
        <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
          1. Dietary preference
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {DIET_OPTIONS.map((opt) => {
            const active = user.diet === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...user, diet: opt.id as DietType })}
                className={`min-h-[88px] rounded-2xl border p-4 text-left transition-all duration-150 ${
                  active
                    ? "border-[var(--color-saffron)] bg-[var(--color-plum)] text-[#FFF6E9] shadow-md dark:bg-[var(--color-saffron)] dark:text-[#2A1300]"
                    : "border-[var(--border-glass)] bg-[var(--bg-flat)] text-[var(--text-primary)] hover:border-[var(--color-saffron)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold">{opt.label}</span>
                  {active && <Check className="h-4 w-4" aria-hidden="true" />}
                </div>
                <p
                  className={`mt-1 text-xs leading-snug ${
                    active
                      ? "text-[#FFF6E9]/85 dark:text-[#2A1300]/80"
                      : "text-[var(--text-secondary)]"
                  }`}
                >
                  {opt.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Allergens */}
      <section className="glass-layer-1 rounded-[28px] p-6">
        <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
          2. Allergens to block automatically
        </h2>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Dishes containing selected allergens will be hard-blocked with an icon
          + text warning.
        </p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {ALLERGEN_OPTIONS.map((item) => {
            const selected = user.allergens.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleAllergen(item.id)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-2xl border px-4 text-sm font-bold transition-all duration-150 ${
                  selected
                    ? "border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] text-[var(--status-danger)]"
                    : "border-[var(--border-strong)] bg-[var(--bg-flat)] text-[var(--text-primary)] hover:border-[var(--color-saffron)]"
                }`}
              >
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                <span>{item.label}</span>
                {selected && <span className="text-xs font-extrabold">(Blocked)</span>}
              </button>
            );
          })}
        </div>
      </section>

      {/* City + Budget */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="glass-layer-1 rounded-[28px] p-6">
          <label
            htmlFor="onboard-city"
            className="flex items-center gap-2 text-lg font-extrabold text-[var(--text-primary)]"
          >
            <MapPin className="h-5 w-5 text-[var(--color-saffron)]" aria-hidden="true" />
            3. Delivery city
          </label>
          <select
            id="onboard-city"
            value={user.city}
            onChange={(e) => onChange({ ...user, city: e.target.value })}
            className="mt-4 min-h-[48px] w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-flat)] px-4 text-sm font-semibold text-[var(--text-primary)]"
          >
            {CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </section>

        <section className="glass-layer-1 rounded-[28px] p-6">
          <label
            htmlFor="onboard-budget"
            className="flex items-center justify-between gap-2 text-lg font-extrabold text-[var(--text-primary)]"
          >
            <span className="inline-flex items-center gap-2">
              <Wallet className="h-5 w-5 text-[var(--color-saffron)]" aria-hidden="true" />
              4. Meal budget
            </span>
            <span className="text-[var(--color-plum)] dark:text-[#FFC864]">
              {formatINR(user.budget)}
            </span>
          </label>
          <input
            id="onboard-budget"
            type="range"
            min={250}
            max={3500}
            step={50}
            value={user.budget}
            onChange={(e) =>
              onChange({ ...user, budget: Number(e.target.value) })
            }
            className="mt-5 w-full accent-[#FF9F1C]"
          />
          <div className="mt-1 flex justify-between text-xs font-semibold text-[var(--text-muted)]">
            <span>₹250</span>
            <span>₹1,500</span>
            <span>₹3,500</span>
          </div>
        </section>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onContinue}
          className="btn-primary min-h-[50px] px-7 text-base"
        >
          Save &amp; Chat with the Genie
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
