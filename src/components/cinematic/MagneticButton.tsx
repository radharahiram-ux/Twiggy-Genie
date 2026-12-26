"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useTheme } from "@/components/ThemeProvider";

interface MagneticButtonProps {
  href: string;
  external?: boolean;
  variant?: "primary" | "secondary";
  children: React.ReactNode;
  className?: string;
  ariaLabel?: string;
}

export function MagneticButton({
  href,
  external = false,
  variant = "primary",
  children,
  className = "",
  ariaLabel,
}: MagneticButtonProps) {
  const { reducedMotion } = useTheme();
  const ref = useRef<HTMLAnchorElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (reducedMotion || e.pointerType !== "mouse") return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    setOffset({ x: dx * 0.2, y: dy * 0.24 });
  };

  const reset = () => setOffset({ x: 0, y: 0 });

  const base =
    variant === "primary"
      ? "bg-[#FF9F1C] text-[#240C33] hover:bg-[#FFB347] shadow-[0_14px_34px_-10px_rgba(255,159,28,0.65)]"
      : "border border-[#FFF6E9]/25 bg-[#FFF6E9]/10 text-[#FFF6E9] backdrop-blur-md hover:border-[#FF9F1C]/60 hover:bg-[#FFF6E9]/15";

  const sharedClasses = `inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-2xl px-7 text-sm font-extrabold transition-[transform,background-color,border-color,box-shadow] duration-200 ease-out active:scale-95 focus-visible:outline focus-visible:outline-3 focus-visible:outline-[#FF9F1C] focus-visible:outline-offset-2 ${base} ${className}`;

  const style = reducedMotion
    ? undefined
    : { transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` };

  if (external) {
    return (
      <a
        ref={ref}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel}
        onPointerMove={handleMove}
        onPointerLeave={reset}
        style={style}
        className={sharedClasses}
      >
        {children}
      </a>
    );
  }

  return (
    <Link
      ref={ref}
      href={href}
      aria-label={ariaLabel}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      style={style}
      className={sharedClasses}
    >
      {children}
    </Link>
  );
}
