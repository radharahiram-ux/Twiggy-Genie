"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Database,
  Lock,
  MessageSquareHeart,
  Navigation,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Terminal,
  Wallet,
} from "lucide-react";
import { TiltGlassCard } from "./TiltGlassCard";
import { MagneticButton } from "./MagneticButton";
import { WebGLErrorBoundary } from "./WebGLErrorBoundary";
import { useCanRender3D } from "./usePerformanceTier";
import { GenieMascot } from "@/components/GenieMascot";
import { Scooter3D } from "@/components/Scooter3D";
import { useTheme } from "@/components/ThemeProvider";

const ScooterRoadScene = dynamic(() => import("./ScooterRoadScene"), {
  ssr: false,
  loading: () => (
    <div className="h-[240px] w-full animate-pulse rounded-3xl bg-[#241333]/60" />
  ),
});

/* =========================================================
   SECTION 2: LIVE 3D PHONE DEMO
   ========================================================= */
const TYPED_PROMPT = "Warm Jain dinner under ₹400, no peanuts";

export function LivePhoneDemoSection() {
  const { reducedMotion } = useTheme();
  const [phase, setPhase] = useState(reducedMotion ? 3 : 0);
  const [typedLen, setTypedLen] = useState(reducedMotion ? TYPED_PROMPT.length : 0);

  useEffect(() => {
    if (reducedMotion) {
      setPhase(3);
      setTypedLen(TYPED_PROMPT.length);
      return;
    }

    let cancelled = false;
    let timer = 0;

    const runLoop = () => {
      setPhase(0);
      setTypedLen(0);
      let i = 0;
      const typeNext = () => {
        if (cancelled) return;
        i += 1;
        setTypedLen(i);
        if (i < TYPED_PROMPT.length) {
          timer = window.setTimeout(typeNext, 42);
        } else {
          timer = window.setTimeout(() => {
            if (cancelled) return;
            setPhase(1);
            timer = window.setTimeout(() => {
              if (cancelled) return;
              setPhase(2);
              timer = window.setTimeout(() => {
                if (cancelled) return;
                setPhase(3);
                timer = window.setTimeout(runLoop, 3200);
              }, 1100);
            }, 900);
          }, 450);
        }
      };
      timer = window.setTimeout(typeNext, 350);
    };

    runLoop();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [reducedMotion]);

  return (
    <section
      id="live-demo"
      className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6"
    >
      <div className="grid items-center gap-12 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-5"
        >
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#FF9F1C]">
            02 · Live Demo
          </p>
          <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#FFF6E9] sm:text-5xl">
            Watch the Genie build a safe cart.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#DECDE8]">
            Type naturally in plain English. Every dish suggestion passes
            deterministic backend checks for your diet, allergen blocklist, and
            budget before it ever reaches your cart.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {["Typing", "Guardrails", "Dish cards", "Cart filled"].map(
              (label, idx) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    setTypedLen(TYPED_PROMPT.length);
                    setPhase(idx);
                  }}
                  className={`min-h-[42px] rounded-full border px-4 text-xs font-bold transition-colors ${
                    phase === idx
                      ? "border-[#FF9F1C] bg-[#FF9F1C] text-[#240C33]"
                      : "border-[#FFF6E9]/20 bg-[#FFF6E9]/5 text-[#DECDE8] hover:border-[#FF9F1C]/50"
                  }`}
                >
                  {label}
                </button>
              )
            )}
          </div>
        </motion.div>

        {/* 3D Angled Phone */}
        <div className="flex justify-center lg:col-span-7">
          <TiltGlassCard className="relative w-full max-w-[360px] rounded-[42px] border-2 border-[#FFF6E9]/20 bg-gradient-to-b from-[#2A153A]/95 to-[#160B21]/95 p-3 shadow-[0_40px_100px_-24px_rgba(255,159,28,0.28)]">
            {/* Phone notch */}
            <div className="mx-auto mb-3 h-5 w-28 rounded-full bg-black/55" />

            {/* Phone screen */}
            <div className="space-y-3 rounded-[30px] bg-[#12091C] p-4 min-h-[430px] border border-white/10">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF9F1C] to-[#5A2B78] text-[#FFF6E9]">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-extrabold text-[#FFF6E9]">
                      Twiggy Genie
                    </p>
                    <p className="text-[10px] font-semibold text-[#6FE0A9]">
                      Jain · No Peanuts · ₹400 cap
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#FF9F1C]/15 px-2 py-0.5 text-[10px] font-bold text-[#FFC864]">
                  Live
                </span>
              </div>

              {/* Self-typing user bubble */}
              <div className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[#5A2B78] px-3.5 py-2.5 text-xs font-medium text-[#FFF6E9]">
                  {TYPED_PROMPT.slice(0, typedLen)}
                  {phase === 0 && (
                    <span className="ml-0.5 inline-block h-3 w-0.5 animate-pulse bg-[#FF9F1C]" />
                  )}
                </div>
              </div>

              {/* Guardrail pass */}
              {phase >= 1 && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl border border-[#246346] bg-[#122E22] px-3 py-2 text-[11px] text-[#6FE0A9]"
                >
                  <div className="flex items-center gap-1.5 font-bold">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>4 server guardrails passed</span>
                  </div>
                  <p className="mt-0.5 text-[#C5EBD8]">
                    Diet: Jain · Allergens: 0 · Open kitchens only
                  </p>
                </motion.div>
              )}

              {/* Dish cards */}
              {phase >= 2 && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-2"
                >
                  {[
                    { name: "Royal Jain Dal & Phulka Box", rest: "Sattvic Hearth", price: "₹340", emoji: "🥗" },
                    { name: "Kesar Moong Jain Khichdi", rest: "Sattvic Hearth", price: "₹310", emoji: "🍲" },
                  ].map((d) => (
                    <div
                      key={d.name}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/[0.06] p-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-2xl" aria-hidden="true">
                          {d.emoji}
                        </span>
                        <div>
                          <p className="text-xs font-bold text-[#FFF6E9]">{d.name}</p>
                          <p className="text-[10px] text-[#DECDE8]">{d.rest} · Safe</p>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold text-[#FFC864]">
                        {d.price}
                      </span>
                    </div>
                  ))}
                </motion.div>
              )}

              {/* Cart filled */}
              {phase >= 3 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-3 flex items-center justify-between rounded-2xl bg-[#FF9F1C] px-3.5 py-3 text-[#240C33]"
                >
                  <div className="flex items-center gap-2 text-xs font-extrabold">
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span>1 item in cart</span>
                  </div>
                  <span className="text-xs font-extrabold">₹340 · Confirm →</span>
                </motion.div>
              )}
            </div>
          </TiltGlassCard>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   SECTION 3: GUARDRAIL SHIELD (unsafe dish bounces off!)
   ========================================================= */
const GUARDRAIL_RINGS = [
  { label: "Diet", desc: "Jain, veg, eggetarian & non-veg enforced server-side", icon: Sparkles },
  { label: "Allergens", desc: "Peanuts, shellfish, dairy, gluten & more hard-blocked", icon: ShieldAlert },
  { label: "Budget", desc: "Live ₹ ceiling warns before you overspend", icon: Wallet },
  { label: "Human Confirmation", desc: "Never orders without your explicit tap", icon: Lock },
];

export function GuardrailShieldSection() {
  const { reducedMotion } = useTheme();
  const [bounceCount, setBounceCount] = useState(0);

  return (
    <section
      id="guardrails"
      className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6"
    >
      <div className="mb-12 max-w-2xl">
        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#FF9F1C]">
          03 · Guardrail Shield
        </p>
        <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#FFF6E9] sm:text-5xl">
          Unsafe dishes bounce right off.
        </h2>
        <p className="mt-4 text-base text-[#DECDE8]">
          Four concentric server-side rings inspect every menu lookup and cart
          action. Even a clever prompt cannot sneak a blocked allergen past the
          backend.
        </p>
      </div>

      <div className="grid items-center gap-10 lg:grid-cols-12">
        {/* Glowing concentric rings visual */}
        <div className="relative flex min-h-[360px] items-center justify-center lg:col-span-6">
          {[320, 250, 180, 110].map((size, idx) => (
            <motion.div
              key={size}
              aria-hidden="true"
              className="absolute rounded-full border border-[#FF9F1C]/30"
              style={{ width: size, height: size }}
              animate={
                reducedMotion
                  ? undefined
                  : {
                      scale: [1, 1.03, 1],
                      opacity: [0.35 + idx * 0.14, 0.7, 0.35 + idx * 0.14],
                    }
              }
              transition={{ duration: 3 + idx * 0.6, repeat: Infinity }}
            />
          ))}

          {/* Core shield */}
          <div className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#FF9F1C] to-[#3B1650] shadow-[0_0_60px_rgba(255,159,28,0.45)]">
            <ShieldCheck className="h-11 w-11 text-[#FFF6E9]" aria-hidden="true" />
          </div>

          {/* Unsafe dish card bouncing off */}
          <motion.div
            key={bounceCount}
            initial={reducedMotion ? undefined : { x: -135, y: -115, opacity: 1, rotate: -6 }}
            animate={
              reducedMotion
                ? undefined
                : {
                    x: [-135, -38, -145],
                    y: [-115, -24, -108],
                    rotate: [-6, 12, -10],
                  }
            }
            transition={{ duration: 2.2, times: [0, 0.35, 1], ease: "easeOut" }}
            className="absolute z-20 w-[210px] rounded-2xl border border-[#F2A8A8] bg-[#361518] p-3 text-[#FF9999] shadow-2xl"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold">
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>BLOCKED: Peanuts</span>
            </div>
            <p className="mt-1 text-xs font-bold text-[#FFF6E9]">
              Crushed Peanut Pad Thai
            </p>
            <p className="mt-0.5 text-[10px] text-[#FFD1D1]">
              Rejected by allergen ring
            </p>
          </motion.div>

          <button
            type="button"
            onClick={() => setBounceCount((c) => c + 1)}
            className="absolute bottom-2 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#FFF6E9]/25 bg-[#241333]/90 px-4 text-xs font-bold text-[#FFF6E9] hover:border-[#FF9F1C]"
          >
            <ShieldAlert className="h-4 w-4 text-[#FF9F1C]" aria-hidden="true" />
            Test bounce again
          </button>
        </div>

        {/* Ring descriptions */}
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
          {GUARDRAIL_RINGS.map((ring) => {
            const Icon = ring.icon;
            return (
              <TiltGlassCard key={ring.label} className="p-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FF9F1C]/15 text-[#FFC864]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-3 text-lg font-extrabold text-[#FFF6E9]">
                  {ring.label}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#DECDE8]">
                  {ring.desc}
                </p>
              </TiltGlassCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   SECTION 4: JOURNEY (Ask -> Check -> Confirm -> Track) + 3D SCOOTER
   ========================================================= */
const JOURNEY_STEPS = [
  { label: "Ask", desc: "Tell the Genie what you're craving, in natural language.", icon: MessageSquareHeart, eta: 26 },
  { label: "Check", desc: "Server-side guardrails verify diet, allergens, budget & kitchen hours.", icon: ShieldCheck, eta: 22 },
  { label: "Confirm", desc: "Review the flat, still ₹ bill and tap confirm explicitly.", icon: Lock, eta: 14 },
  { label: "Track", desc: "Follow the electric scooter gliding to your doorstep.", icon: Navigation, eta: 0 },
];

export function JourneySection() {
  const [step, setStep] = useState(1);
  const can3D = useCanRender3D();

  return (
    <section
      id="journey"
      className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6"
    >
      <div className="mb-10 max-w-2xl">
        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#FF9F1C]">
          04 · The Journey
        </p>
        <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#FFF6E9] sm:text-5xl">
          Ask. Check. Confirm. Track.
        </h2>
      </div>

      {/* Interactive 3D Scooter stage */}
      <div className="overflow-hidden rounded-[32px] border border-[#FFF6E9]/14 bg-gradient-to-br from-[#2B1240] to-[#13081D] p-4 sm:p-6 shadow-[0_32px_80px_-24px_rgba(0,0,0,0.75)]">
        {can3D ? (
          <WebGLErrorBoundary fallback={<Scooter3D step={step} etaMins={JOURNEY_STEPS[step].eta} />}>
            <div className="h-[240px] w-full sm:h-[280px]">
              <ScooterRoadScene step={step} />
            </div>
          </WebGLErrorBoundary>
        ) : (
          <Scooter3D step={step} etaMins={JOURNEY_STEPS[step].eta} />
        )}

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {JOURNEY_STEPS.map((item, idx) => {
            const Icon = item.icon;
            const active = idx === step;
            return (
              <button
                key={item.label}
                type="button"
                aria-pressed={active}
                onClick={() => setStep(idx)}
                className={`min-h-[112px] rounded-2xl border p-4 text-left transition-all duration-200 ${
                  active
                    ? "border-[#FF9F1C] bg-[#FF9F1C]/15 text-[#FFF6E9]"
                    : "border-[#FFF6E9]/10 bg-white/[0.03] text-[#DECDE8] hover:border-[#FFF6E9]/25"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#3B1650] text-[#FF9F1C]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-bold text-[#FFC864]">
                    0{idx + 1}
                  </span>
                </div>
                <p className="mt-3 text-base font-extrabold">{item.label}</p>
                <p className="mt-1 text-xs leading-relaxed opacity-85">
                  {item.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   SECTION 5: DEVELOPER POWER (Interactive MCP Tool Pipeline)
   ========================================================= */
interface McpToolCardInfo {
  name: string;
  category: "Read" | "Cart" | "Order";
  title: string;
  requestSummary: string;
  checks: string[];
  outcome: string;
  requiresConfirm?: boolean;
}

const MCP_TOOLS: McpToolCardInfo[] = [
  {
    name: "list_restaurants",
    category: "Read",
    title: "Discover open kitchens",
    requestSummary: "Find open restaurants delivering to your saved city.",
    checks: ["City geo-filter", "Live opening hours"],
    outcome: "18 open kitchens matched nearby",
  },
  {
    name: "get_menu",
    category: "Read",
    title: "Inspect kitchen menu",
    requestSummary: "Fetch dishes with verified allergen & diet tags.",
    checks: ["Diet tags verified", "Allergen matrix attached"],
    outcome: "24 dishes loaded with safety badges",
  },
  {
    name: "search_safe_dishes",
    category: "Read",
    title: "Search safe cravings",
    requestSummary: 'Query "creamy paneer" under ₹450 for your profile.',
    checks: ["Diet rule enforced", "Blocked allergens removed", "Budget ceiling applied"],
    outcome: "2 verified-safe dishes returned",
  },
  {
    name: "get_cart",
    category: "Cart",
    title: "Read live cart",
    requestSummary: "Inspect current items, quantities, and ₹ subtotal.",
    checks: ["Scoped to Bearer token owner", "Re-validated prices"],
    outcome: "1 item · ₹380 subtotal",
  },
  {
    name: "add_to_cart",
    category: "Cart",
    title: "Add verified dish",
    requestSummary: "Add Saffron Malai Paneer Bowl (qty 1) to cart.",
    checks: ["Allergen blocklist passed", "Kitchen open verified"],
    outcome: "Added safely · Budget at 42%",
  },
  {
    name: "remove_from_cart",
    category: "Cart",
    title: "Remove dish",
    requestSummary: "Drop an item or decrement quantity cleanly.",
    checks: ["Cart ownership verified", "Subtotal recalculated"],
    outcome: "Cart updated · 0 items left",
  },
  {
    name: "preview_order",
    category: "Order",
    title: "Generate flat ₹ quote",
    requestSummary: "Build itemised bill with GST, ETA & 5-min expiry token.",
    checks: ["Prices locked", "High-value > ₹2,000 check"],
    outcome: "Quote ready · Expires in 05:00",
  },
  {
    name: "place_order",
    category: "Order",
    title: "Place order (gated)",
    requestSummary: "Submit the confirmed order using a one-time token.",
    checks: ["Single-use token check", "Human tap required"],
    outcome: "Blocked unless user explicitly taps Confirm",
    requiresConfirm: true,
  },
];

export function DeveloperPowerSection() {
  const [activeToolName, setActiveToolName] = useState("search_safe_dishes");
  const activeTool =
    MCP_TOOLS.find((t) => t.name === activeToolName) ?? MCP_TOOLS[2];

  const categoryStyles: Record<McpToolCardInfo["category"], string> = {
    Read: "bg-[#2A1638] text-[#E4C8FA] border-[#5E347D]",
    Cart: "bg-[#33220B] text-[#FFC66D] border-[#7A4F10]",
    Order: "bg-[#122E22] text-[#6FE0A9] border-[#246346]",
  };

  return (
    <section
      id="developers"
      className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6"
    >
      <div className="grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#FF9F1C]">
            05 · Developer Power
          </p>
          <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#FFF6E9] sm:text-5xl">
            Built MCP-native from day one.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#DECDE8]">
            Connect any AI client to{" "}
            <code className="rounded-lg bg-[#FFF6E9]/10 px-2 py-0.5 font-mono text-sm text-[#FFC864]">
              /mcp
            </code>{" "}
            with scoped Bearer tokens. Tap any of the 8 typed tools to see how
            server guardrails inspect every call before returning a result.
          </p>

          <div
            role="tablist"
            aria-label="MCP tool inspector"
            className="mt-6 flex flex-wrap gap-2"
          >
            {MCP_TOOLS.map((tool) => {
              const isSelected = tool.name === activeTool.name;
              return (
                <button
                  key={tool.name}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveToolName(tool.name)}
                  className={`min-h-[40px] rounded-xl border px-3 font-mono text-xs font-semibold transition-all duration-150 ${
                    isSelected
                      ? "border-[#FF9F1C] bg-[#FF9F1C] text-[#240C33] shadow-[0_8px_20px_-6px_rgba(255,159,28,0.6)]"
                      : "border-[#FFF6E9]/15 bg-[#241333]/80 text-[#FFE19C] hover:border-[#FF9F1C]/50"
                  }`}
                >
                  {tool.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Visual Interactive Pipeline Card */}
        <div className="lg:col-span-7">
          <TiltGlassCard className="p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FF9F1C]/15 text-[#FF9F1C]">
                  <Terminal className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-mono text-sm font-extrabold text-[#FFF6E9]">
                    {activeTool.name}
                  </p>
                  <p className="text-xs text-[#DECDE8]">{activeTool.title}</p>
                </div>
              </div>
              <span
                className={`rounded-full border px-3 py-1 text-[11px] font-bold ${categoryStyles[activeTool.category]}`}
              >
                {activeTool.category} tool
              </span>
            </div>

            <motion.div
              key={activeTool.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className="mt-5 grid gap-4 sm:grid-cols-3"
            >
              {/* Step 1: Client Ask */}
              <div className="rounded-2xl border border-white/10 bg-[#140A1E]/85 p-4">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#B9A3C8]">
                  1 · AI Client
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#FFF6E9]">
                  {activeTool.requestSummary}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-[#FFC864]">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  Bearer token
                </span>
              </div>

              {/* Step 2: Server Guardrails */}
              <div className="rounded-2xl border border-[#FF9F1C]/35 bg-[#2A1638]/75 p-4">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFC864]">
                  2 · Server Checks
                </p>
                <ul className="mt-2 space-y-1.5">
                  {activeTool.checks.map((chk) => (
                    <li
                      key={chk}
                      className="flex items-start gap-1.5 text-xs text-[#FFF6E9]"
                    >
                      <ShieldCheck
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6FE0A9]"
                        aria-hidden="true"
                      />
                      <span>{chk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Step 3: Outcome */}
              <div
                className={`rounded-2xl border p-4 ${
                  activeTool.requiresConfirm
                    ? "border-[#7A4F10] bg-[#33220B]/85"
                    : "border-[#246346] bg-[#122E22]/85"
                }`}
              >
                <p
                  className={`text-[11px] font-extrabold uppercase tracking-wider ${
                    activeTool.requiresConfirm ? "text-[#FFC66D]" : "text-[#6FE0A9]"
                  }`}
                >
                  3 · Safe Result
                </p>
                <p className="mt-2 text-xs font-bold leading-relaxed text-[#FFF6E9]">
                  {activeTool.outcome}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold text-[#DECDE8]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#6FE0A9]" aria-hidden="true" />
                  One-time hash verified
                </span>
              </div>
            </motion.div>
          </TiltGlassCard>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   SECTION 6: BY THE NUMBERS (honest seeded dataset stats)
   ========================================================= */
const STATS = [
  { value: "120", label: "Restaurants", note: "Seeded demo data" },
  { value: "3,000", label: "Dishes", note: "Seeded demo data" },
  { value: "8", label: "MCP Tools", note: "Typed & guardrail-enforced" },
  { value: "40", label: "Eval Intents", note: "Included in dataset" },
];

export function ByTheNumbersSection() {
  return (
    <section
      id="numbers"
      className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6"
    >
      <div className="mb-10 text-center">
        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#FF9F1C]">
          06 · By the Numbers
        </p>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#FFF6E9] sm:text-4xl">
          Honest scope. Real architecture.
        </h2>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map((s) => (
          <TiltGlassCard key={s.label} className="p-6 text-center">
            <p className="bg-gradient-to-b from-[#FFE19C] to-[#FF9F1C] bg-clip-text text-5xl font-extrabold tracking-tight text-transparent">
              {s.value}
            </p>
            <p className="mt-2 text-base font-extrabold text-[#FFF6E9]">
              {s.label}
            </p>
            <p className="mt-1 text-xs font-semibold text-[#B9A3C8]">
              {s.note}
            </p>
          </TiltGlassCard>
        ))}
      </div>
    </section>
  );
}

/* =========================================================
   SECTION 7: TECH STACK ORBIT
   ========================================================= */
const STACK_ITEMS = [
  { name: "Next.js", angle: 0 },
  { name: "TypeScript", angle: 60 },
  { name: "Neon Postgres", angle: 120 },
  { name: "Drizzle", angle: 180 },
  { name: "MCP", angle: 240 },
  { name: "Vercel AI SDK", angle: 300 },
];

export function TechStackOrbitSection() {
  const { reducedMotion } = useTheme();

  return (
    <section
      id="stack"
      className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6"
    >
      <div className="mb-10 text-center">
        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#FF9F1C]">
          07 · Tech Stack
        </p>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#FFF6E9] sm:text-4xl">
          Modern, typed, serverless core.
        </h2>
      </div>

      <div className="relative mx-auto hidden h-[360px] w-[360px] items-center justify-center sm:flex sm:h-[400px] sm:w-[400px]">
        <div
          aria-hidden="true"
          className="h-[290px] w-[290px] rounded-full border border-dashed border-[#FF9F1C]/35"
        />
        <div className="absolute flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#FF9F1C] to-[#3B1650] shadow-[0_0_55px_rgba(255,159,28,0.4)]">
          <Database className="h-9 w-9 text-[#FFF6E9]" aria-hidden="true" />
        </div>

        <motion.div
          animate={reducedMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0"
        >
          {STACK_ITEMS.map((item) => {
            const rad = (item.angle * Math.PI) / 180;
            const radius = 148;
            const x = Math.cos(rad) * radius;
            const y = Math.sin(rad) * radius;
            return (
              <div
                key={item.name}
                style={{
                  left: `calc(50% + ${x}px)`,
                  top: `calc(50% + ${y}px)`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                <motion.div
                  animate={reducedMotion ? undefined : { rotate: -360 }}
                  transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
                  className="whitespace-nowrap rounded-2xl border border-[#FFF6E9]/20 bg-[#241333]/90 px-3.5 py-2 text-xs font-extrabold text-[#FFF6E9] shadow-lg backdrop-blur-md"
                >
                  {item.name}
                </motion.div>
              </div>
            );
          })}
        </motion.div>
      </div>

      {/* Mobile clean grid */}
      <div className="grid grid-cols-2 gap-3 sm:hidden">
        {STACK_ITEMS.map((item) => (
          <div
            key={item.name}
            className="rounded-2xl border border-[#FFF6E9]/15 bg-[#241333]/80 px-4 py-3 text-center text-xs font-extrabold text-[#FFF6E9]"
          >
            {item.name}
          </div>
        ))}
      </div>
    </section>
  );
}

/* =========================================================
   SECTION 8: FINAL CALL (Genie bows!)
   ========================================================= */
export function FinalCallSection() {
  const { reducedMotion } = useTheme();

  return (
    <section className="relative mx-auto max-w-6xl px-4 pb-28 pt-16 sm:px-6">
      <div className="relative overflow-hidden rounded-[40px] border border-[#FF9F1C]/30 bg-gradient-to-br from-[#3B1650]/90 via-[#220E30]/95 to-[#140A1E]/95 p-8 text-center shadow-[0_40px_100px_-24px_rgba(255,159,28,0.28)] sm:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-[#FF9F1C]/20 blur-3xl"
        />

        <motion.div
          animate={reducedMotion ? undefined : { rotate: [0, 8, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          className="relative z-10 inline-flex"
        >
          <GenieMascot state="success" size={126} />
        </motion.div>

        <h2 className="relative z-10 mt-4 text-3xl font-extrabold tracking-tight text-[#FFF6E9] sm:text-5xl">
          Your next meal is one wish away.
        </h2>
        <p className="relative z-10 mx-auto mt-3 max-w-xl text-base text-[#DECDE8]">
          Launch the interactive prototype, explore the design system, or clone
          the full-stack MCP repository on GitHub.
        </p>

        <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-4">
          <MagneticButton href="/app" variant="primary">
            Try the Genie
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </MagneticButton>
          <MagneticButton
            href="https://github.com/radharahiram-ux/Twiggy-Genie"
            external
            variant="secondary"
          >
            View on GitHub
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
