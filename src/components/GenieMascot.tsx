"use client";

import React from "react";
import type { GenieState } from "@/lib/types";
import { useTheme } from "./ThemeProvider";

interface GenieMascotProps {
  state?: GenieState;
  size?: number;
  className?: string;
  label?: string;
}

export function GenieMascot({
  state = "idle",
  size = 96,
  className = "",
  label,
}: GenieMascotProps) {
  const { reducedMotion } = useTheme();

  const animClass = reducedMotion
    ? ""
    : state === "thinking"
    ? "animate-genie-think"
    : state === "success"
    ? "animate-genie-success"
    : state === "warning"
    ? "animate-genie-warn"
    : "animate-genie-idle";

  const auraColor =
    state === "success"
      ? "#1B9C63"
      : state === "warning"
      ? "#D94343"
      : state === "thinking"
      ? "#FF9F1C"
      : "#FF9F1C";

  const accessibleLabel =
    label ??
    `Twiggy Genie mascot in ${state} state`;

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${animClass} ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={accessibleLabel}
    >
      {/* Soft radial aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-1 rounded-full blur-xl opacity-35 transition-colors duration-300"
        style={{ background: auraColor }}
      />

      <svg
        viewBox="0 0 120 120"
        width={size}
        height={size}
        className="relative z-10 overflow-visible"
        fill="none"
      >
        <defs>
          <linearGradient id="tg-body" x1="20" y1="20" x2="100" y2="105" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6D3294" />
            <stop offset="55%" stopColor="#3B1650" />
            <stop offset="100%" stopColor="#240C33" />
          </linearGradient>
          <linearGradient id="tg-turban" x1="28" y1="10" x2="92" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFC864" />
            <stop offset="55%" stopColor="#FF9F1C" />
            <stop offset="100%" stopColor="#D47400" />
          </linearGradient>
          <linearGradient id="tg-face" x1="40" y1="40" x2="80" y2="75" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF6E9" />
            <stop offset="100%" stopColor="#F2DFC6" />
          </linearGradient>
          <linearGradient id="tg-tail" x1="60" y1="84" x2="60" y2="116" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF9F1C" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#FF9F1C" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {/* Wispy magic tail */}
        <path
          d="M46 86 C42 97, 56 104, 60 114 C66 104, 78 96, 74 86 Z"
          fill="url(#tg-tail)"
        />

        {/* Floating arms depending on pose */}
        {state === "success" ? (
          <>
            <path d="M32 70 C18 62, 16 48, 22 44" stroke="#5A2B78" strokeWidth="9" strokeLinecap="round" />
            <circle cx="22" cy="43" r="5.5" fill="#FF9F1C" />
            <path d="M88 70 C102 62, 104 48, 98 44" stroke="#5A2B78" strokeWidth="9" strokeLinecap="round" />
            <circle cx="98" cy="43" r="5.5" fill="#FF9F1C" />
          </>
        ) : state === "thinking" ? (
          <>
            <path d="M33 72 C24 76, 22 82, 26 84" stroke="#5A2B78" strokeWidth="9" strokeLinecap="round" />
            <path d="M87 70 C94 64, 86 58, 79 62" stroke="#5A2B78" strokeWidth="9" strokeLinecap="round" />
            <circle cx="78" cy="63" r="5" fill="#FFF6E9" />
          </>
        ) : state === "warning" ? (
          <>
            <path d="M32 70 C20 64, 18 56, 24 52" stroke="#5A2B78" strokeWidth="9" strokeLinecap="round" />
            <path d="M88 70 C100 64, 102 56, 96 52" stroke="#5A2B78" strokeWidth="9" strokeLinecap="round" />
            {/* Tiny shield badge */}
            <circle cx="97" cy="48" r="9" fill="#D94343" stroke="#FFF6E9" strokeWidth="2" />
            <path d="M97 43.5 V49" stroke="#FFF6E9" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="97" cy="52.3" r="1.2" fill="#FFF6E9" />
          </>
        ) : (
          <>
            <path d="M33 72 C23 76, 22 83, 28 84" stroke="#5A2B78" strokeWidth="8.5" strokeLinecap="round" />
            <path d="M87 72 C97 76, 98 83, 92 84" stroke="#5A2B78" strokeWidth="8.5" strokeLinecap="round" />
          </>
        )}

        {/* Rounded body / vest */}
        <path
          d="M34 65 C34 56, 86 56, 86 65 C86 84, 76 92, 60 92 C44 92, 34 84, 34 65 Z"
          fill="url(#tg-body)"
        />
        {/* Saffron sash */}
        <path
          d="M39 78 Q60 88 81 78 L78 85 Q60 93 42 85 Z"
          fill="#FF9F1C"
        />

        {/* Head */}
        <rect x="35" y="34" width="50" height="36" rx="18" fill="url(#tg-face)" stroke="#3B1650" strokeWidth="2.5" />

        {/* Ears / gold hoops */}
        <circle cx="34" cy="53" r="4.5" stroke="#FF9F1C" strokeWidth="2.5" fill="none" />
        <circle cx="86" cy="53" r="4.5" stroke="#FF9F1C" strokeWidth="2.5" fill="none" />

        {/* Turban */}
        <path
          d="M28 40 C26 20, 44 12, 60 12 C76 12, 94 20, 92 40 C82 34, 70 32, 60 32 C50 32, 38 34, 28 40 Z"
          fill="url(#tg-turban)"
          stroke="#3B1650"
          strokeWidth="2.5"
        />
        {/* Turban folds */}
        <path d="M36 28 Q60 18 84 28" stroke="#FFF6E9" strokeWidth="2" strokeOpacity="0.55" fill="none" />
        {/* Turban plume */}
        <path d="M60 14 C62 4, 72 2, 72 10 C68 12, 64 13, 60 14 Z" fill="#FFF6E9" stroke="#3B1650" strokeWidth="1.8" />
        {/* Central gem */}
        <circle cx="60" cy="27" r="6" fill={state === "warning" ? "#D94343" : state === "success" ? "#1B9C63" : "#3B1650"} stroke="#FFF6E9" strokeWidth="2" />
        <circle cx="58.2" cy="25.2" r="1.6" fill="#FFF6E9" fillOpacity="0.85" />

        {/* Facial Expressions by state */}
        {state === "success" ? (
          <>
            <path d="M45 51 Q49 45 53 51" stroke="#240C33" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            <path d="M67 51 Q71 45 75 51" stroke="#240C33" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            <path d="M51 58 Q60 66 69 58" stroke="#240C33" strokeWidth="2.6" strokeLinecap="round" fill="none" />
            <circle cx="43" cy="56" r="3" fill="#FF9F1C" fillOpacity="0.45" />
            <circle cx="77" cy="56" r="3" fill="#FF9F1C" fillOpacity="0.45" />
          </>
        ) : state === "thinking" ? (
          <>
            <circle cx="49" cy="49" r="3.2" fill="#240C33" />
            <circle cx="71" cy="49" r="3.2" fill="#240C33" />
            <circle cx="50" cy="48" r="1" fill="#FFF" />
            <circle cx="72" cy="48" r="1" fill="#FFF" />
            <path d="M54 60 L66 58.5" stroke="#240C33" strokeWidth="2.5" strokeLinecap="round" />
            {/* Thinking dots above right */}
            <circle cx="94" cy="24" r="3.2" fill="#FF9F1C" />
            <circle cx="102" cy="17" r="4.5" fill="#FF9F1C" fillOpacity="0.8" />
            <circle cx="111" cy="10" r="2.8" fill="#FF9F1C" fillOpacity="0.6" />
          </>
        ) : state === "warning" ? (
          <>
            <path d="M44 45 L53 48" stroke="#240C33" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M76 45 L67 48" stroke="#240C33" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="49" cy="52" r="3" fill="#240C33" />
            <circle cx="71" cy="52" r="3" fill="#240C33" />
            <path d="M54 62 Q60 58 66 62" stroke="#240C33" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <>
            <circle cx="49" cy="50" r="3.4" fill="#240C33" />
            <circle cx="71" cy="50" r="3.4" fill="#240C33" />
            <circle cx="50.2" cy="48.8" r="1.2" fill="#FFF" />
            <circle cx="72.2" cy="48.8" r="1.2" fill="#FFF" />
            <path d="M53 58.5 Q60 64 67 58.5" stroke="#240C33" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <circle cx="43" cy="56" r="2.8" fill="#FF9F1C" fillOpacity="0.35" />
            <circle cx="77" cy="56" r="2.8" fill="#FF9F1C" fillOpacity="0.35" />
          </>
        )}

        {/* Small sparkles in success state */}
        {state === "success" && (
          <>
            <path d="M16 26 L18 20 L20 26 L26 28 L20 30 L18 36 L16 30 L10 28 Z" fill="#FF9F1C" />
            <path d="M100 22 L101.5 18 L103 22 L107 23.5 L103 25 L101.5 29 L100 25 L96 23.5 Z" fill="#FF9F1C" />
          </>
        )}
      </svg>
    </div>
  );
}
