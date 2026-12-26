"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Lock,
  MessageSquareHeart,
  Navigation,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { GenieLamp3D } from "@/components/GenieLamp3D";
import { LandingChatDemo } from "@/components/LandingChatDemo";
import { DishCard } from "@/components/DishCard";
import { DEFAULT_USER, SAMPLE_DISHES } from "@/lib/data";
import { useTheme } from "@/components/ThemeProvider";
import type { GenieState } from "@/lib/types";

const STORY_STEPS = [
  {
    id: "ask",
    number: "01",
    title: "Ask naturally",
    subtitle: "Tell the Genie your craving, mood, or budget.",
    detail:
      "Type or tap quick-reply chips like “High-protein Jain dinner under ₹400”. Streaming replies keep the conversation fast and warm.",
    genieState: "idle" as GenieState,
    progress: 0.35,
    icon: MessageSquareHeart,
  },
  {
    id: "check",
    number: "02",
    title: "Server checks guardrails",
    subtitle: "Diet, allergens & kitchen status enforced server-side.",
    detail:
      "Every dish passes deterministic server checks before you can even add it to your cart. Blocked items show clear icon + text warnings.",
    genieState: "thinking" as GenieState,
    progress: 0.65,
    icon: ShieldCheck,
  },
  {
    id: "confirm",
    number: "03",
    title: "Confirm explicitly",
    subtitle: "No surprise orders. Ever.",
    detail:
      "Bills, allergen warnings, and confirm buttons stay flat and still. Orders above ₹2,000 require a second confirmation step.",
    genieState: "warning" as GenieState,
    progress: 0.85,
    icon: Lock,
  },
  {
    id: "track",
    number: "04",
    title: "Track in 3D",
    subtitle: "Watch your scooter glide along the live route.",
    detail:
      "Follow every milestone from kitchen ticket to doorstep with transparent ETA updates and a celebratory sparkle burst only after success.",
    genieState: "success" as GenieState,
    progress: 1,
    icon: Navigation,
  },
];

const SAFETY_FEATURES = [
  {
    icon: ShieldCheck,
    title: "Server-enforced allergen shield",
    body: "Even if a prompt tries to bypass your rules, the backend rejects dishes containing blocked allergens.",
  },
  {
    icon: Lock,
    title: "Explicit tap-to-order",
    body: "The AI can draft a cart, but only an explicit user tap on a flat, still confirm button can place an order.",
  },
  {
    icon: CheckCircle2,
    title: "Double check above ₹2,000",
    body: "High-value orders automatically unlock a second confirmation step so accidental feast orders never happen.",
  },
  {
    icon: Wallet,
    title: "Live budget meter",
    body: "Shifts colour and displays icon + text guidance as your cart nears or passes your preferred ₹ limit.",
  },
  {
    icon: KeyRound,
    title: "One-time MCP tokens",
    body: "Create scoped agent tokens, copy once with an unmistakable warning, and revoke in a single tap.",
  },
  {
    icon: Sparkles,
    title: "Accessible by design",
    body: "WCAG AA contrast on frosted glass, 44px+ touch targets, keyboard focus rings, and instant reduced-motion mode.",
  },
];

export default function LandingPage() {
  const { reducedMotion } = useTheme();
  const storyRef = useRef<HTMLDivElement>(null);
  const [heroLampProgress, setHeroLampProgress] = useState(0.55);
  const [activeStory, setActiveStory] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      // Hero golden lamp releases the genie as you scroll down
      const p = Math.min(1, Math.max(0.28, 0.28 + y / 420));
      setHeroLampProgress(p);

      // Update active scroll story step
      const storyEl = storyRef.current;
      if (storyEl) {
        const rect = storyEl.getBoundingClientRect();
        const total = Math.max(1, rect.height - window.innerHeight * 0.45);
        const passed = Math.max(0, -rect.top + window.innerHeight * 0.25);
        const ratio = Math.min(0.999, passed / total);
        setActiveStory(Math.floor(ratio * STORY_STEPS.length));
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const currentStory = STORY_STEPS[activeStory];

  return (
    <div className="relative pb-24">
      {/* HERO SECTION */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:pt-14">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left copy + CTAs */}
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-glass-2)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--color-plum)] dark:text-[#FFC864]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--color-saffron)]" aria-hidden="true" />
              Genie Lamp Glass · Server-Enforced Safety
            </span>

            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl">
              Order what you crave.{" "}
              <span className="bg-gradient-to-r from-[#3B1650] via-[#7A2D7F] to-[#FF9F1C] bg-clip-text text-transparent dark:from-[#FFE19C] dark:via-[#FF9F1C] dark:to-[#E4C8FA]">
                Never what hurts you.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              Twiggy Genie is your friendly AI food ordering assistant with strict
              server-side guardrails for Jain, veg, allergens, and budget — plus
              explicit tap-to-order confirmation every single time.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/app" className="btn-primary text-base px-6 min-h-[50px]">
                Try the Genie
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Link href="/design-system" className="btn-secondary text-base min-h-[50px]">
                Explore Design System
              </Link>
            </div>

            {/* Trust pills */}
            <div className="mt-8 flex flex-wrap gap-4 text-xs font-bold text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[var(--status-safe)]" aria-hidden="true" />
                Zero silent orders
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[var(--status-safe)]" aria-hidden="true" />
                Icon + text allergen warnings
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[var(--status-safe)]" aria-hidden="true" />
                WCAG AA &amp; reduced motion
              </span>
            </div>
          </div>

          {/* Right visual: 3D Golden Lamp + Animated Chat Demo */}
          <div className="relative lg:col-span-6">
            <div className="relative mx-auto max-w-xl">
              {/* Layer 1 Decorative Glass Card behind */}
              <div
                aria-hidden="true"
                className="glass-layer-1 absolute -right-4 -top-4 hidden h-full w-full rounded-[32px] lg:block"
              />
              <div className="relative z-10 flex flex-col items-center gap-2">
                <div className="-mb-10 z-20">
                  <GenieLamp3D
                    releaseProgress={heroLampProgress}
                    genieState={reducedMotion ? "idle" : "success"}
                    className="!h-[220px] !w-[240px]"
                  />
                </div>
                <div className="w-full relative z-10">
                  <LandingChatDemo />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SCROLL-DRIVEN STORY: Ask -> Check -> Confirm -> Track */}
      <section
        id="how-it-works"
        ref={storyRef}
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6"
      >
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[var(--color-saffron-hover)] dark:text-[var(--color-saffron)]">
            Scroll-driven story
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Ask. Check. Confirm. Track.
          </h2>
          <p className="mt-3 text-base text-[var(--text-secondary)]">
            Every step balances magical responsiveness with calm, flat safety
            controls where trust matters most.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left sticky lamp & pose */}
          <div className="lg:col-span-5">
            <div className="glass-layer-2 sticky top-28 rounded-[32px] p-6 text-center">
              <GenieLamp3D
                releaseProgress={currentStory.progress}
                genieState={currentStory.genieState}
              />
              <div className="mt-2 rounded-2xl bg-[var(--bg-glass-3)] p-4 border border-[var(--border-glass)]">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--color-saffron-hover)] dark:text-[var(--color-saffron)]">
                  Step {currentStory.number} of 04
                </p>
                <h3 className="mt-1 text-xl font-extrabold text-[var(--text-primary)]">
                  {currentStory.title}
                </h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  {currentStory.subtitle}
                </p>
              </div>
              <div className="mt-4 flex justify-center gap-2">
                {STORY_STEPS.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveStory(idx)}
                    className={`min-h-[40px] rounded-xl px-3 text-xs font-bold transition-colors ${
                      idx === activeStory
                        ? "bg-[var(--color-plum)] text-[#FFF6E9] dark:bg-[var(--color-saffron)] dark:text-[#2A1300]"
                        : "bg-black/5 text-[var(--text-secondary)] hover:bg-black/10 dark:bg-white/10"
                    }`}
                  >
                    {s.number}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right story cards */}
          <div className="space-y-6 lg:col-span-7">
            {STORY_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isActive = idx === activeStory;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveStory(idx)}
                  className={`block w-full rounded-[28px] p-6 text-left transition-all duration-200 ${
                    isActive
                      ? "glass-layer-3 ring-2 ring-[var(--color-saffron)]"
                      : "glass-layer-1 opacity-85 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                        isActive
                          ? "bg-[var(--color-saffron)] text-[#2A1300]"
                          : "bg-[var(--color-plum-tint)] text-[var(--color-plum)] dark:bg-white/10 dark:text-[#FFE19C]"
                      }`}
                    >
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <div>
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                        Step {step.number}
                      </span>
                      <h3 className="mt-1 text-xl font-extrabold text-[var(--text-primary)]">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-sm font-semibold text-[var(--color-plum)] dark:text-[#FFC864]">
                        {step.subtitle}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {step.detail}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* INTERACTIVE 3D DISH CARD PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-[var(--color-saffron-hover)] dark:text-[var(--color-saffron)]">
              Interactive Physics
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
              Hover to tilt. Safety blocks stay flat &amp; still.
            </h2>
          </div>
          <Link href="/app?screen=chat" className="btn-secondary text-sm">
            Open full chat cart
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {SAMPLE_DISHES.slice(0, 3).map((dish) => (
            <DishCard
              key={dish.id}
              dish={dish}
              user={DEFAULT_USER}
              onAdd={() => {
                window.location.href = "/app?screen=chat";
              }}
              onAskAlternative={() => {
                window.location.href = "/app?screen=chat";
              }}
            />
          ))}
        </div>
      </section>

      {/* SAFETY FEATURES BENTO */}
      <section id="safety" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[var(--color-saffron-hover)] dark:text-[var(--color-saffron)]">
            Built for trust
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Guardrails that never sleep
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SAFETY_FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="glass-layer-2 group rounded-3xl p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[var(--color-saffron)] hover:shadow-[var(--shadow-3)]"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-plum)] text-[#FF9F1C] transition-transform duration-200 group-hover:scale-105">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-extrabold text-[var(--text-primary)]">
                  {feat.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {feat.body}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* SCREEN JUMP FOOTER */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="glass-layer-3 rounded-[32px] p-8 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="text-3xl font-extrabold text-[var(--text-primary)]">
                Explore every screen of the prototype
              </h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Jump directly into onboarding, the live AI chat cart, high-value
                order confirmation, 3D scooter tracking, MCP tokens, or the full
                component library.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {[
                { label: "Sign up & Login", href: "/app?screen=auth" },
                { label: "Onboarding", href: "/app?screen=onboarding" },
                { label: "AI Chat & Cart", href: "/app?screen=chat" },
                { label: "Confirmation", href: "/app?screen=confirmation" },
                { label: "Order Tracking", href: "/app?screen=tracking" },
                { label: "Profile", href: "/app?screen=profile" },
                { label: "MCP Tokens", href: "/app?screen=mcp" },
                { label: "Design System", href: "/design-system" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="btn-secondary text-xs min-h-[42px] px-4"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* STICKY "TRY THE GENIE" CTA */}
      <Link
        href="/app"
        className="btn-primary fixed bottom-5 right-5 z-40 rounded-full px-5 shadow-[var(--shadow-3)] ring-2 ring-white/50 dark:ring-[#240C33]"
        aria-label="Try the Twiggy Genie interactive prototype"
      >
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        <span>Try the Genie</span>
      </Link>
    </div>
  );
}
