"use client";

import React, { useRef, useState } from "react";
import { useTheme } from "@/components/ThemeProvider";

interface TiltGlassCardProps {
  children: React.ReactNode;
  className?: string;
}

export function TiltGlassCard({ children, className = "" }: TiltGlassCardProps) {
  const { reducedMotion } = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, hovered: false });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType !== "mouse") return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Math.max(-8, Math.min(8, -y * 14)),
      ry: Math.max(-8, Math.min(8, x * 14)),
      hovered: true,
    });
  };

  const reset = () => setTilt({ rx: 0, ry: 0, hovered: false });

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      className={`rounded-3xl border border-[#FFF6E9]/14 bg-[#241333]/65 backdrop-blur-xl shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)] transition-[transform,border-color,box-shadow] duration-200 ease-out ${
        tilt.hovered ? "border-[#FF9F1C]/45" : ""
      } ${className}`}
      style={
        reducedMotion
          ? undefined
          : {
              transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(${
                tilt.hovered ? "-4px" : "0px"
              })`,
            }
      }
    >
      {children}
    </div>
  );
}
