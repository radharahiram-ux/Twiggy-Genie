"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import type { CartItem, UserPreferences } from "@/lib/types";
import { formatINR } from "@/lib/data";
import { DietBadge } from "@/components/Badges";
import { GenieMascot } from "@/components/GenieMascot";
import { SparkleBurst } from "@/components/SparkleBurst";

interface ConfirmationScreenProps {
  items: CartItem[];
  user: UserPreferences;
  onBackToChat: () => void;
  onOrderConfirmed: (totals: {
    subtotal: number;
    deliveryFee: number;
    gst: number;
    total: number;
  }) => void;
}

export function ConfirmationScreen({
  items,
  user,
  onBackToChat,
  onOrderConfirmed,
}: ConfirmationScreenProps) {
  const [status, setStatus] = useState<
    "review" | "second-step" | "success" | "expired"
  >("review");
  const [doubleCheckAck, setDoubleCheckAck] = useState(false);

  const subtotal = items.reduce(
    (sum, item) => sum + item.dish.price * item.quantity,
    0
  );
  const deliveryFee = subtotal > 0 ? 39 : 0;
  const gst = Math.round(subtotal * 0.05);
  const total = subtotal + deliveryFee + gst;
  const requiresSecondStep = total > 2000;

  const handleFirstConfirm = () => {
    if (requiresSecondStep) {
      setStatus("second-step");
    } else {
      setStatus("success");
      window.setTimeout(() => {
        onOrderConfirmed({ subtotal, deliveryFee, gst, total });
      }, 950);
    }
  };

  const handleSecondConfirm = () => {
    if (!doubleCheckAck) return;
    setStatus("success");
    window.setTimeout(() => {
      onOrderConfirmed({ subtotal, deliveryFee, gst, total });
    }, 950);
  };

  if (items.length === 0) {
    return (
      <div className="surface-flat mx-auto max-w-xl rounded-3xl p-8 text-center">
        <GenieMascot state="idle" size={88} />
        <h1 className="mt-4 text-2xl font-extrabold text-[var(--text-primary)]">
          Nothing to confirm yet
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Your cart is empty. Ask the Genie for safe dishes and add one before
          heading to confirmation.
        </p>
        <button
          type="button"
          onClick={onBackToChat}
          className="btn-primary mt-6"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Chat
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToChat}
          className="btn-secondary text-xs min-h-[42px]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Cart
        </button>

        <button
          type="button"
          onClick={() =>
            setStatus((s) => (s === "expired" ? "review" : "expired"))
          }
          className="text-xs font-bold text-[var(--text-muted)] underline hover:text-[var(--text-primary)] min-h-[40px]"
        >
          {status === "expired"
            ? "Restore active quote"
            : "Preview expired confirmation"}
        </button>
      </div>

      {/* Expired or Used Confirmation State (Flat & Still) */}
      {status === "expired" && (
        <div
          role="alert"
          className="surface-flat rounded-3xl border-[var(--status-warn-border)] bg-[var(--status-warn-bg)] p-6 text-[var(--status-warn)]"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0" aria-hidden="true" />
            <div>
              <h1 className="text-xl font-extrabold">
                This confirmation token has expired or was already used
              </h1>
              <p className="mt-1 text-sm">
                For safety, Twiggy Genie confirmation tokens expire after 5
                minutes and can never be replayed. Prices and kitchen status
                must be re-verified before ordering.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setStatus("review")}
                  className="btn-flat-confirm"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  Refresh quote
                </button>
                <button
                  type="button"
                  onClick={onBackToChat}
                  className="btn-secondary"
                >
                  Edit cart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Sparkle Celebration ONLY after explicit confirmation */}
      {status === "success" && (
        <div className="surface-flat relative overflow-visible rounded-3xl border-[var(--status-safe-border)] bg-[var(--status-safe-bg)] p-8 text-center">
          <SparkleBurst active={true} />
          <div className="inline-flex">
            <GenieMascot state="success" size={108} />
          </div>
          <h1 className="mt-3 text-2xl font-extrabold text-[var(--status-safe)]">
            Order confirmed!
          </h1>
          <p className="mt-1 text-sm text-[var(--text-primary)]">
            Redirecting to live 3D scooter tracking…
          </p>
        </div>
      )}

      {/* Flat & Still Bill + Explicit Confirm Surface */}
      {(status === "review" || status === "second-step") && (
        <section className="surface-flat rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-flat)] pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--status-safe)]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Verified safe for {user.diet.toUpperCase()}
              </div>
              <h1 className="mt-1 text-2xl font-extrabold text-[var(--text-primary)]">
                Review &amp; confirm order
              </h1>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Flat, still confirmation surface · Token expires in 04:52
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-flat)] bg-[var(--bg-canvas)] px-4 py-2 text-right">
              <p className="inline-flex items-center gap-1 text-xs font-bold text-[var(--text-muted)]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                ETA
              </p>
              <p className="text-lg font-extrabold text-[var(--text-primary)]">
                26 mins
              </p>
            </div>
          </div>

          {/* Itemised bill in INR */}
          <div className="mt-5 space-y-3">
            {items.map(({ dish, quantity }) => (
              <div
                key={dish.id}
                className="flex items-start justify-between gap-4 border-b border-[var(--border-flat)] pb-3 last:border-b-0"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[var(--text-primary)]">
                      {quantity} × {dish.name}
                    </span>
                    <DietBadge diet={dish.diet} />
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">
                    {dish.restaurant} · Zero blocked allergens
                  </p>
                </div>
                <span className="text-sm font-extrabold text-[var(--text-primary)]">
                  {formatINR(dish.price * quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="mt-5 rounded-2xl border border-[var(--border-flat)] bg-[var(--bg-canvas)] p-4 text-sm">
            <div className="flex justify-between py-1 text-[var(--text-secondary)]">
              <span>Item subtotal</span>
              <span className="font-semibold">{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between py-1 text-[var(--text-secondary)]">
              <span>Electric delivery fee</span>
              <span className="font-semibold">{formatINR(deliveryFee)}</span>
            </div>
            <div className="flex justify-between py-1 text-[var(--text-secondary)]">
              <span>GST &amp; packaging (5%)</span>
              <span className="font-semibold">{formatINR(gst)}</span>
            </div>
            <div className="mt-2 flex justify-between border-t border-[var(--border-flat)] pt-3 text-base font-extrabold text-[var(--text-primary)]">
              <span>To pay</span>
              <span>{formatINR(total)}</span>
            </div>
          </div>

          {/* High-value order warning (> ₹2,000) */}
          {requiresSecondStep && (
            <div
              role="alert"
              className="surface-flat mt-5 rounded-2xl border-[var(--status-warn-border)] bg-[var(--status-warn-bg)] p-4 text-sm text-[var(--status-warn)]"
            >
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-extrabold">
                    High-value order safeguard (above ₹2,000)
                  </p>
                  <p className="mt-0.5 text-xs">
                    Because this order totals {formatINR(total)}, Twiggy Genie
                    requires a second explicit confirmation before placing it.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Primary explicit confirm OR second step */}
          {status === "review" ? (
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)]">
                <Lock className="h-4 w-4" aria-hidden="true" />
                Never placed without your explicit tap
              </p>
              <button
                type="button"
                onClick={handleFirstConfirm}
                className="btn-flat-confirm w-full sm:w-auto"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {requiresSecondStep
                  ? `Continue to 2nd Check (${formatINR(total)})`
                  : `Confirm & Place Order · ${formatINR(total)}`}
              </button>
            </div>
          ) : (
            <div className="surface-flat mt-6 rounded-2xl border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] p-4">
              <p className="text-sm font-extrabold text-[var(--status-danger)]">
                Step 2 of 2: Final confirmation required
              </p>
              <label className="mt-3 flex min-h-[44px] cursor-pointer items-center gap-3 text-sm font-semibold text-[var(--text-primary)]">
                <input
                  type="checkbox"
                  checked={doubleCheckAck}
                  onChange={(e) => setDoubleCheckAck(e.target.checked)}
                  className="h-5 w-5 accent-[#3B1650]"
                />
                <span>
                  I confirm placing this {formatINR(total)} order to {user.city}.
                </span>
              </label>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleSecondConfirm}
                  disabled={!doubleCheckAck}
                  className="btn-flat-confirm"
                >
                  Place High-Value Order · {formatINR(total)}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStatus("review");
                    setDoubleCheckAck(false);
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
