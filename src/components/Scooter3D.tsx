"use client";

import React from "react";
import { Home, UtensilsCrossed } from "lucide-react";
import { useTheme } from "./ThemeProvider";

interface Scooter3DProps {
  /** 0..4 order status step */
  step: number;
  etaMins: number;
}

export function Scooter3D({ step, etaMins }: Scooter3DProps) {
  const { reducedMotion } = useTheme();
  const pct = Math.min(100, Math.max(0, (step / 4) * 100));

  return (
    <div
      className="relative overflow-hidden rounded-3xl border border-[var(--border-glass)] bg-gradient-to-br from-[#3B1650] via-[#2B103B] to-[#1D0B29] p-5 text-[#FFF6E9] shadow-[var(--shadow-2)]"
      style={{ perspective: "900px" }}
    >
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#FFC864]">
            Live 3D Route
          </p>
          <p className="text-lg font-extrabold">
            {step >= 4 ? "Arrived at your door" : `ETA ${etaMins} mins`}
          </p>
        </div>
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#FFF6E9]">
          {Math.round(pct)}%
        </span>
      </div>

      {/* Perspective Road Scene */}
      <div className="relative h-36 w-full overflow-hidden rounded-2xl bg-[#1A0A24]/70 border border-white/10">
        {/* Ambient city skyline dots */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-16 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(circle at 18% 55%, #FF9F1C 2px, transparent 3px), radial-gradient(circle at 42% 35%, #FFF6E9 2px, transparent 3px), radial-gradient(circle at 68% 60%, #FF9F1C 2px, transparent 3px), radial-gradient(circle at 86% 38%, #FFF6E9 2px, transparent 3px)",
          }}
        />

        {/* Road Ribbon */}
        <div
          aria-hidden="true"
          className="absolute inset-x-4 bottom-6 h-11 rounded-full bg-white/10 border border-white/15"
          style={{
            transform: reducedMotion ? "none" : "rotateX(38deg)",
            transformOrigin: "center bottom",
          }}
        >
          {/* Dashed center lane */}
          <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-[#FFF6E9]/35" />
          {/* Saffron progress trail */}
          <div
            className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-[#FF9F1C]/40 to-[#FF9F1C]/80 transition-all duration-500 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Start: Kitchen pin */}
        <div className="absolute bottom-9 left-5 flex flex-col items-center gap-1">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#5A2B78] border border-white/25 shadow-md">
            <UtensilsCrossed className="h-4 w-4 text-[#FFF6E9]" aria-hidden="true" />
          </div>
          <span className="text-[10px] font-bold text-white/75">Kitchen</span>
        </div>

        {/* End: Home pin */}
        <div className="absolute bottom-9 right-5 flex flex-col items-center gap-1">
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-full border shadow-md transition-colors ${
              step >= 4
                ? "bg-[#136F46] border-[#6FE0A9]"
                : "bg-[#FF9F1C] border-[#FFF6E9]"
            }`}
          >
            <Home
              className={`h-4 w-4 ${step >= 4 ? "text-white" : "text-[#2A1300]"}`}
              aria-hidden="true"
            />
          </div>
          <span className="text-[10px] font-bold text-white/75">You</span>
        </div>

        {/* 3D Scooter gliding along the route */}
        <div
          className="absolute bottom-[46px] z-20 -translate-x-1/2 transition-all duration-700 ease-out"
          style={{ left: `${10 + pct * 0.8}%` }}
          role="img"
          aria-label={`Delivery scooter at ${Math.round(pct)}% of the route`}
        >
          <div className={reducedMotion || step >= 4 ? "" : "animate-scooter-bob"}>
            <svg width="56" height="40" viewBox="0 0 64 46" fill="none">
              {/* Soft ground shadow */}
              <ellipse cx="32" cy="40" rx="22" ry="4" fill="rgba(0,0,0,0.45)" />
              {/* Wheels */}
              <circle cx="17" cy="34" r="7" fill="#1E1526" stroke="#FFE19C" strokeWidth="2.4" />
              <circle cx="47" cy="34" r="7" fill="#1E1526" stroke="#FFE19C" strokeWidth="2.4" />
              {/* Scooter body */}
              <path
                d="M14 28 L30 28 L36 16 L47 16 L50 28 L42 32 L18 32 Z"
                fill="#FF9F1C"
                stroke="#2A1300"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              {/* Insulated genie food box */}
              <rect x="8" y="13" width="18" height="15" rx="4" fill="#6D3294" stroke="#FFF6E9" strokeWidth="1.6" />
              <path d="M13 20 H21" stroke="#FF9F1C" strokeWidth="2.2" strokeLinecap="round" />
              {/* Rider helmet */}
              <circle cx="33" cy="9" r="5.5" fill="#FFF6E9" stroke="#2A1300" strokeWidth="1.6" />
              <path d="M35 8 H39" stroke="#3B1650" strokeWidth="2.2" strokeLinecap="round" />
              {/* Headlight beam */}
              {step < 4 && (
                <path d="M51 20 L63 16 L63 26 Z" fill="#FFE19C" fillOpacity="0.45" />
              )}
            </svg>
          </div>
        </div>
      </div>

      <p className="mt-3 text-xs text-[#DECDE8]">
        Tamper-proof bag · Rider Arjun S. · Electric scooter (0g tailpipe CO₂)
      </p>
    </div>
  );
}
