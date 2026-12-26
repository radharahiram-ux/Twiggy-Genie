"use client";

import React from "react";
import { GenieMascot } from "./GenieMascot";
import { useTheme } from "./ThemeProvider";
import type { GenieState } from "@/lib/types";

interface GenieLamp3DProps {
  /** 0 = tucked in lamp, 1 = fully released above lamp */
  releaseProgress: number;
  genieState?: GenieState;
  className?: string;
}

export function GenieLamp3D({
  releaseProgress,
  genieState = "idle",
  className = "",
}: GenieLamp3DProps) {
  const { reducedMotion } = useTheme();
  const clamped = Math.max(0, Math.min(1, releaseProgress));
  const effectiveProgress = reducedMotion ? 1 : clamped;

  const genieY = 48 - effectiveProgress * 76; // rises up from spout
  const genieScale = 0.52 + effectiveProgress * 0.54;
  const genieOpacity = 0.25 + effectiveProgress * 0.75;
  const lampTilt = reducedMotion ? 0 : (1 - effectiveProgress) * -6;

  return (
    <div
      className={`relative mx-auto flex h-[280px] w-[280px] sm:h-[320px] sm:w-[320px] items-end justify-center select-none ${className}`}
      style={{ perspective: "900px" }}
    >
      {/* Back depth glow (Layer 1) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-10 h-52 w-52 rounded-full blur-3xl ${
          reducedMotion ? "opacity-40" : "animate-lamp-glow"
        }`}
        style={{
          background:
            "radial-gradient(circle, rgba(255,159,28,0.48) 0%, rgba(59,22,80,0.32) 58%, transparent 78%)",
        }}
      />

      {/* Rising magic plume connecting spout to genie */}
      <svg
        aria-hidden="true"
        viewBox="0 0 240 240"
        className="pointer-events-none absolute bottom-12 left-1/2 h-56 w-56 -translate-x-1/2"
        style={{ opacity: Math.min(1, effectiveProgress * 1.1) }}
      >
        <defs>
          <linearGradient id="tg-plume" x1="120" y1="220" x2="120" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF9F1C" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#8B48B5" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#FFF6E9" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path
          d="M155 205 C140 165, 92 155, 118 100 C138 58, 120 35, 120 20 C90 48, 86 92, 108 135 C124 166, 134 185, 146 212 Z"
          fill="url(#tg-plume)"
        />
      </svg>

      {/* Genie Mascot emerging from the golden lamp */}
      <div
        className="absolute left-1/2 top-8 z-20 -translate-x-1/2 transition-transform duration-300 ease-out"
        style={{
          transform: `translate(-50%, ${genieY}px) scale(${genieScale})`,
          opacity: genieOpacity,
        }}
      >
        <GenieMascot state={genieState} size={132} />
      </div>

      {/* 3D Golden Lamp (Layer 3) */}
      <div
        className="relative z-30 mb-3 transition-transform duration-300 ease-out"
        style={{
          transform: `rotateZ(${lampTilt}deg) rotateX(10deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Ground shadow */}
        <div
          aria-hidden="true"
          className="absolute -bottom-3 left-1/2 h-6 w-48 -translate-x-1/2 rounded-full blur-md"
          style={{ background: "rgba(36, 12, 51, 0.35)" }}
        />

        <svg
          viewBox="0 0 260 120"
          className="w-[228px] sm:w-[258px] h-auto drop-shadow-[0_18px_28px_rgba(59,22,80,0.28)]"
          role="img"
          aria-label="3D Golden Twiggy Genie Lamp"
        >
          <defs>
            <linearGradient id="lamp-gold" x1="20" y1="10" x2="230" y2="105" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFE19C" />
              <stop offset="28%" stopColor="#FF9F1C" />
              <stop offset="65%" stopColor="#C96F00" />
              <stop offset="100%" stopColor="#7C3F00" />
            </linearGradient>
            <linearGradient id="lamp-shine" x1="80" y1="30" x2="180" y2="75" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFF6E9" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#FFE19C" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#FF9F1C" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Back Handle */}
          <path
            d="M72 62 C36 48, 22 24, 42 18 C58 14, 68 38, 62 52"
            fill="none"
            stroke="url(#lamp-gold)"
            strokeWidth="12"
            strokeLinecap="round"
          />

          {/* Pedestal Base */}
          <path
            d="M96 92 C96 86, 164 86, 164 92 L176 108 C176 112, 84 112, 84 108 Z"
            fill="url(#lamp-gold)"
            stroke="#532800"
            strokeWidth="2"
          />

          {/* Lamp Body */}
          <path
            d="M66 64 C66 44, 186 44, 198 52 C216 34, 232 18, 248 24 C236 44, 218 68, 196 80 C176 92, 84 94, 66 64 Z"
            fill="url(#lamp-gold)"
            stroke="#532800"
            strokeWidth="2.2"
          />

          {/* Lid + Plum Jewel */}
          <ellipse cx="128" cy="48" rx="34" ry="9" fill="#B56200" stroke="#532800" strokeWidth="1.8" />
          <path d="M104 46 C108 32, 148 32, 152 46 Z" fill="url(#lamp-gold)" stroke="#532800" strokeWidth="1.8" />
          <circle cx="128" cy="27" r="7" fill="#3B1650" stroke="#FFE19C" strokeWidth="2.2" />
          <circle cx="126" cy="25" r="2" fill="#FFF6E9" />

          {/* Specular highlight */}
          <path
            d="M84 62 C98 50, 152 50, 178 60 C156 68, 108 72, 84 62 Z"
            fill="url(#lamp-shine)"
          />

          {/* Engraved Plum Band */}
          <path
            d="M78 72 Q130 86 184 72"
            fill="none"
            stroke="#3B1650"
            strokeWidth="3.5"
            strokeOpacity="0.6"
          />
          {/* Tiny spout glow */}
          <circle cx="244" cy="24" r="5" fill="#FFF6E9" fillOpacity={0.35 + effectiveProgress * 0.55} />
        </svg>
      </div>
    </div>
  );
}
