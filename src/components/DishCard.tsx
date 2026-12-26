"use client";

import React, { useRef, useState } from "react";
import { Clock, Plus, ShieldAlert, Star, Store } from "lucide-react";
import type { Dish, UserPreferences } from "@/lib/types";
import { checkDishSafety, formatINR } from "@/lib/data";
import { AllergenBadge, DietBadge, SafeVerifiedBadge } from "./Badges";
import { useTheme } from "./ThemeProvider";

interface DishCardProps {
  dish: Dish;
  user: Pick<UserPreferences, "diet" | "allergens">;
  onAdd?: (dish: Dish, sourceRect?: DOMRect) => void;
  onAskAlternative?: (dish: Dish) => void;
  quantityInCart?: number;
}

export function DishCard({
  dish,
  user,
  onAdd,
  onAskAlternative,
  quantityInCart = 0,
}: DishCardProps) {
  const { reducedMotion } = useTheme();
  const cardRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, lifted: false });

  const safetyBlock = checkDishSafety(dish, user);
  const isClosed = !dish.restaurantOpen;
  const isDisabled = Boolean(safetyBlock) || isClosed;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || isDisabled || e.pointerType !== "mouse") return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    // Max 8 degrees tilt toward pointer
    setTilt({
      rx: Math.max(-8, Math.min(8, -y * 14)),
      ry: Math.max(-8, Math.min(8, x * 14)),
      lifted: true,
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0, lifted: false });

  const handleAdd = () => {
    if (isDisabled || !onAdd) return;
    const rect = btnRef.current?.getBoundingClientRect() ?? cardRef.current?.getBoundingClientRect();
    onAdd(dish, rect);
  };

  return (
    <article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      className={`group relative rounded-3xl p-4 transition-[box-shadow,transform] duration-200 ease-out ${
        isDisabled ? "surface-flat" : "glass-layer-2"
      }`}
      style={
        reducedMotion || isDisabled
          ? undefined
          : {
              transform: `perspective(800px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(${
                tilt.lifted ? "-4px" : "0px"
              })`,
            }
      }
    >
      {/* Dish Visual Banner */}
      <div
        className="relative flex h-24 items-center justify-between overflow-hidden rounded-2xl px-4 text-white"
        style={{
          background: isDisabled
            ? "linear-gradient(135deg, #4A3F52 0%, #2B2133 100%)"
            : `linear-gradient(135deg, ${dish.accentFrom} 0%, ${dish.accentTo} 100%)`,
        }}
      >
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-white/85">
            {dish.restaurant}
          </span>
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="inline-flex items-center gap-1 rounded-full bg-black/25 px-2 py-0.5">
              <Star className="h-3 w-3 fill-[#FF9F1C] text-[#FF9F1C]" aria-hidden="true" />
              {dish.rating}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-black/25 px-2 py-0.5">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {dish.etaMins}m
            </span>
          </div>
        </div>
        <span className="text-4xl drop-shadow-md" aria-hidden="true">
          {dish.emoji}
        </span>
      </div>

      {/* Badges row */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <DietBadge diet={dish.diet} />
        {!safetyBlock && !isClosed && <SafeVerifiedBadge />}
        {dish.allergens.map((allergen) => (
          <AllergenBadge
            key={allergen}
            allergen={allergen}
            flagged={user.allergens.includes(allergen)}
          />
        ))}
      </div>

      {/* Title & Description */}
      <h3 className="mt-2.5 text-base font-bold leading-snug text-[var(--text-primary)]">
        {dish.name}
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
        {dish.description}
      </p>

      {/* Flat & Still Safety Block / Restaurant Closed Warning */}
      {safetyBlock && (
        <div
          role="alert"
          className="surface-flat mt-3 rounded-2xl border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] p-3 text-xs text-[var(--status-danger)]"
        >
          <div className="flex items-start gap-2">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-bold">{safetyBlock.label}</p>
              <p className="mt-0.5 opacity-95">{safetyBlock.reason}</p>
              {onAskAlternative && (
                <button
                  type="button"
                  onClick={() => onAskAlternative(dish)}
                  className="mt-2 inline-flex min-h-[36px] items-center rounded-xl border border-[var(--status-danger-border)] bg-white/90 px-3 text-xs font-bold text-[#9B1C1C] hover:bg-white dark:bg-[#2A1013] dark:text-[#FF9999]"
                >
                  Find a safe swap
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {!safetyBlock && isClosed && (
        <div
          role="alert"
          className="surface-flat mt-3 rounded-2xl border-[var(--status-warn-border)] bg-[var(--status-warn-bg)] p-3 text-xs text-[var(--status-warn)]"
        >
          <div className="flex items-start gap-2">
            <Store className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-bold">Restaurant currently closed</p>
              <p className="mt-0.5">
                {dish.restaurant} opens at 7:00 PM. Ordering is paused.
              </p>
              {onAskAlternative && (
                <button
                  type="button"
                  onClick={() => onAskAlternative(dish)}
                  className="mt-2 inline-flex min-h-[36px] items-center rounded-xl border border-[var(--status-warn-border)] bg-white/90 px-3 text-xs font-bold text-[#8A4B00] hover:bg-white dark:bg-[#2D1D06] dark:text-[#FFC66D]"
                >
                  Show open kitchens
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Footer Price + Action */}
      <div className="mt-4 flex items-center justify-between gap-2">
        <div>
          <span className="text-lg font-extrabold text-[var(--text-primary)]">
            {formatINR(dish.price)}
          </span>
          <span className="ml-2 text-xs text-[var(--text-muted)]">
            {dish.calories} kcal
          </span>
        </div>

        <button
          ref={btnRef}
          type="button"
          onClick={handleAdd}
          disabled={isDisabled}
          className={
            isDisabled
              ? "inline-flex min-h-[44px] cursor-not-allowed items-center gap-1.5 rounded-2xl border border-[var(--border-flat)] px-4 text-xs font-bold text-[var(--text-muted)] opacity-70"
              : "btn-primary min-h-[44px] px-4 text-sm"
          }
          aria-label={
            isDisabled
              ? `${dish.name} is blocked and cannot be added`
              : `Add ${dish.name} for ${formatINR(dish.price)}`
          }
        >
          {isDisabled ? (
            <>Blocked</>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {quantityInCart > 0 ? `Add (${quantityInCart})` : "Add"}
            </>
          )}
        </button>
      </div>
    </article>
  );
}
