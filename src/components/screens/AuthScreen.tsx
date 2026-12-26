"use client";

import React, { useState } from "react";
import { ArrowRight, Lock, Mail, ShieldCheck, User } from "lucide-react";
import { GenieMascot } from "@/components/GenieMascot";

interface AuthScreenProps {
  initialName: string;
  initialEmail: string;
  onComplete: (name: string, email: string) => void;
}

export function AuthScreen({
  initialName,
  initialEmail,
  onComplete,
}: AuthScreenProps) {
  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("••••••••••");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (mode === "signup" && name.trim().length < 2) {
      setError("Please enter your full name so the Genie can greet you.");
      return;
    }
    setError("");
    onComplete(name.trim() || "Guest Foodie", email.trim());
  };

  return (
    <div className="mx-auto grid max-w-5xl items-center gap-8 lg:grid-cols-12">
      {/* Left welcome card */}
      <div className="lg:col-span-5 text-center lg:text-left">
        <div className="inline-flex justify-center lg:justify-start">
          <GenieMascot state="idle" size={116} />
        </div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
          {mode === "signup" ? "Create your safe table" : "Welcome back"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          Your diet, allergen blocklist, and ₹ budget are stored server-side and
          enforced on every menu lookup.
        </p>
        <div className="surface-flat mt-5 inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold text-[var(--status-safe)] bg-[var(--status-safe-bg)] border-[var(--status-safe-border)]">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Prototype mode · No real payment or order placed</span>
        </div>
      </div>

      {/* Right form */}
      <div className="glass-layer-2 rounded-[28px] p-6 sm:p-8 lg:col-span-7">
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="mb-6 grid grid-cols-2 rounded-2xl bg-black/5 p-1 dark:bg-white/10"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signup"}
            onClick={() => {
              setMode("signup");
              setError("");
            }}
            className={`min-h-[44px] rounded-xl text-sm font-bold transition-all duration-150 ${
              mode === "signup"
                ? "bg-[var(--bg-flat)] text-[var(--text-primary)] shadow-sm"
                : "text-[var(--text-secondary)]"
            }`}
          >
            Sign up
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`min-h-[44px] rounded-xl text-sm font-bold transition-all duration-150 ${
              mode === "login"
                ? "bg-[var(--bg-flat)] text-[var(--text-primary)] shadow-sm"
                : "text-[var(--text-secondary)]"
            }`}
          >
            Log in
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label
                htmlFor="auth-name"
                className="mb-1.5 block text-xs font-bold text-[var(--text-primary)]"
              >
                Full name
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="min-h-[48px] w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-flat)] pl-10 pr-4 text-sm text-[var(--text-primary)]"
                  placeholder="Aarav Mehta"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="mb-1.5 block text-xs font-bold text-[var(--text-primary)]"
            >
              Email address
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-[48px] w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-flat)] pl-10 pr-4 text-sm text-[var(--text-primary)]"
                placeholder="you@example.in"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="mb-1.5 block text-xs font-bold text-[var(--text-primary)]"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-[48px] w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-flat)] pl-10 pr-4 text-sm text-[var(--text-primary)]"
                required
              />
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="surface-flat rounded-xl border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] px-3 py-2 text-xs font-bold text-[var(--status-danger)]"
            >
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary w-full min-h-[48px] text-sm">
            {mode === "signup" ? "Continue to Safety Setup" : "Log in to Twiggy Genie"}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onComplete(initialName, initialEmail)}
            className="btn-secondary w-full min-h-[44px] text-xs"
          >
            Continue instantly as {initialName} (demo)
          </button>
        </form>
      </div>
    </div>
  );
}
