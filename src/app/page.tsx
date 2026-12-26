"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Github, ShieldCheck, Sparkles } from "lucide-react";
import { GenieLamp3D } from "@/components/GenieLamp3D";
import { MagneticButton } from "@/components/cinematic/MagneticButton";
import { WebGLErrorBoundary } from "@/components/cinematic/WebGLErrorBoundary";
import { useCanRender3D } from "@/components/cinematic/usePerformanceTier";
import {
  ByTheNumbersSection,
  DeveloperPowerSection,
  FinalCallSection,
  GuardrailShieldSection,
  JourneySection,
  LivePhoneDemoSection,
  TechStackOrbitSection,
} from "@/components/cinematic/CinematicSections";

const HeroLampScene = dynamic(
  () => import("@/components/cinematic/HeroLampScene"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center">
        <GenieLamp3D releaseProgress={0.75} genieState="idle" />
      </div>
    ),
  }
);

export default function CinematicLandingPage() {
  const can3D = useCanRender3D();
  const [heroScroll, setHeroScroll] = useState(0.25);

  useEffect(() => {
    const onScroll = () => {
      const p = Math.min(1, Math.max(0, window.scrollY / 680));
      setHeroScroll(p);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#0E0616] text-[#FFF6E9]">
      {/* Ambient cinematic night radial glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-0"
        style={{
          backgroundImage:
            "radial-gradient(64rem 44rem at 76% 12%, rgba(255,159,28,0.16), transparent 60%), radial-gradient(56rem 42rem at 14% 28%, rgba(90,43,120,0.38), transparent 62%), radial-gradient(50rem 36rem at 50% 88%, rgba(255,159,28,0.10), transparent 65%)",
        }}
      />

      <div className="relative z-10">
        {/* SECTION 1: CINEMATIC 3D HERO */}
        <section className="mx-auto flex min-h-[calc(100vh-76px)] max-w-7xl items-center px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid w-full items-center gap-10 lg:grid-cols-12">
            {/* Copy — always visible immediately before 3D loads */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-6"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-[#FF9F1C]/40 bg-[#241333]/80 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.16em] text-[#FFC864] backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-[#FF9F1C]" aria-hidden="true" />
                Genie Lamp Glass · MCP-Native
              </span>

              <h1 className="mt-6 text-5xl font-extrabold leading-[1.04] tracking-tight text-[#FFF6E9] sm:text-6xl lg:text-7xl">
                Wish for food.{" "}
                <span className="bg-gradient-to-r from-[#FFE19C] via-[#FF9F1C] to-[#E4C8FA] bg-clip-text text-transparent">
                  Get it safely.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#DECDE8] sm:text-lg">
                Chat your craving. Server-side checks guard your diet, allergens,
                budget and confirmation.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <MagneticButton href="/app" variant="primary">
                  Try the Genie
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </MagneticButton>
                <MagneticButton
                  href="https://github.com/radharahiram-ux/Twiggy-Genie"
                  external
                  variant="secondary"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  View on GitHub
                </MagneticButton>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-5 text-xs font-bold text-[#B9A3C8]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#6FE0A9]" aria-hidden="true" />
                  Server-enforced guardrails
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-[#FF9F1C]" aria-hidden="true" />
                  8 typed MCP tools
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#6FE0A9]" aria-hidden="true" />
                  WCAG AA &amp; reduced motion
                </span>
              </div>
            </motion.div>

            {/* Right: 3D Golden Lamp + Floating Bowls, Dosas, Spices & Rising Genie */}
            <div className="relative h-[380px] w-full sm:h-[460px] lg:col-span-6 lg:h-[540px]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-10 rounded-full bg-[#FF9F1C]/15 blur-3xl"
              />
              {can3D ? (
                <WebGLErrorBoundary
                  fallback={
                    <div className="flex h-full items-center justify-center">
                      <GenieLamp3D releaseProgress={0.85} genieState="success" />
                    </div>
                  }
                >
                  <HeroLampScene scrollProgress={heroScroll} />
                </WebGLErrorBoundary>
              ) : (
                <div className="flex h-full items-center justify-center">
                  <GenieLamp3D releaseProgress={0.9} genieState="success" />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* SECTION 2: LIVE 3D PHONE DEMO */}
        <LivePhoneDemoSection />

        {/* SECTION 3: GUARDRAIL SHIELD */}
        <GuardrailShieldSection />

        {/* SECTION 4: JOURNEY + 3D SCOOTER */}
        <JourneySection />

        {/* SECTION 5: DEVELOPER POWER */}
        <DeveloperPowerSection />

        {/* SECTION 6: BY THE NUMBERS */}
        <ByTheNumbersSection />

        {/* SECTION 7: TECH STACK ORBIT */}
        <TechStackOrbitSection />

        {/* SECTION 8: FINAL CALL */}
        <FinalCallSection />
      </div>

      {/* Sticky floating "Try the Genie" CTA */}
      <Link
        href="/app"
        className="fixed bottom-5 right-5 z-40 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#FF9F1C] px-5 text-sm font-extrabold text-[#240C33] shadow-[0_14px_34px_-10px_rgba(255,159,28,0.75)] ring-2 ring-[#FFF6E9]/25 transition-transform duration-150 hover:scale-105 active:scale-95"
        aria-label="Try the Twiggy Genie app prototype"
      >
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        <span>Try the Genie</span>
      </Link>
    </div>
  );
}
