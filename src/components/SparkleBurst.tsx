"use client";

import React from "react";
import { useTheme } from "./ThemeProvider";

/**
 * Short celebratory sparkle burst shown ONLY after an order succeeds.
 */
export function SparkleBurst({ active }: { active: boolean }) {
  const { reducedMotion } = useTheme();
  if (!active || reducedMotion) return null;

  const particles = [
    { tx: "-72px", ty: "-58px", color: "#FF9F1C", size: 12 },
    { tx: "68px", ty: "-64px", color: "#FF9F1C", size: 10 },
    { tx: "-96px", ty: "-6px", color: "#6D3294", size: 9 },
    { tx: "94px", ty: "8px", color: "#136F46", size: 11 },
    { tx: "-50px", ty: "56px", color: "#FFB703", size: 8 },
    { tx: "58px", ty: "50px", color: "#6D3294", size: 9 },
    { tx: "0px", ty: "-84px", color: "#136F46", size: 12 },
    { tx: "-24px", ty: "-68px", color: "#FFF6E9", size: 7 },
    { tx: "28px", ty: "-72px", color: "#FF9F1C", size: 8 },
    { tx: "0px", ty: "68px", color: "#FF9F1C", size: 9 },
  ];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {particles.map((p, idx) => (
        <span
          key={idx}
          className="sparkle-dot absolute left-1/2 top-1/2 rounded-full"
          style={
            {
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              boxShadow: `0 0 12px ${p.color}`,
              ["--tx" as string]: p.tx,
              ["--ty" as string]: p.ty,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
