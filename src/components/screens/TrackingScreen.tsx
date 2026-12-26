"use client";

import React from "react";
import {
  CheckCircle2,
  Circle,
  MessageSquareHeart,
  RotateCw,
  ShieldCheck,
} from "lucide-react";
import type { OrderRecord } from "@/lib/types";
import { ORDER_TIMELINE_STEPS, formatINR } from "@/lib/data";
import { Scooter3D } from "@/components/Scooter3D";
import { GenieMascot } from "@/components/GenieMascot";

interface TrackingScreenProps {
  order: OrderRecord;
  onAdvanceStep: () => void;
  onResetStep: () => void;
  onNewOrder: () => void;
}

export function TrackingScreen({
  order,
  onAdvanceStep,
  onResetStep,
  onNewOrder,
}: TrackingScreenProps) {
  const active = ORDER_TIMELINE_STEPS[order.statusStep];
  const isDelivered = order.statusStep >= ORDER_TIMELINE_STEPS.length - 1;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div className="glass-layer-2 flex flex-wrap items-center justify-between gap-4 rounded-[28px] p-5 sm:p-6">
        <div className="flex items-center gap-3.5">
          <GenieMascot state={isDelivered ? "success" : "idle"} size={68} />
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--status-safe)]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Order {order.id}
            </span>
            <h1 className="text-2xl font-extrabold text-[var(--text-primary)]">
              {isDelivered ? "Delivered safely!" : active.title}
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              {active.desc}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {!isDelivered ? (
            <button
              type="button"
              onClick={onAdvanceStep}
              className="btn-primary text-xs min-h-[44px]"
            >
              Simulate next step
            </button>
          ) : (
            <button
              type="button"
              onClick={onResetStep}
              className="btn-secondary text-xs min-h-[44px]"
            >
              <RotateCw className="h-4 w-4" aria-hidden="true" />
              Replay journey
            </button>
          )}
        </div>
      </div>

      {/* 3D Scooter Route */}
      <Scooter3D step={order.statusStep} etaMins={active.etaLeft} />

      <div className="grid gap-6 md:grid-cols-12">
        {/* Timeline */}
        <section className="glass-layer-1 rounded-[28px] p-6 md:col-span-7">
          <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
            Status timeline
          </h2>
          <ol className="mt-5 space-y-5">
            {ORDER_TIMELINE_STEPS.map((st, idx) => {
              const done = idx < order.statusStep;
              const current = idx === order.statusStep;
              return (
                <li key={st.id} className="relative flex items-start gap-3.5">
                  {idx < ORDER_TIMELINE_STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`absolute left-[13px] top-7 h-[calc(100%+4px)] w-0.5 ${
                        done
                          ? "bg-[var(--status-safe)]"
                          : "bg-[var(--border-strong)]"
                      }`}
                    />
                  )}
                  <span className="relative z-10 mt-0.5 shrink-0">
                    {done || (current && isDelivered) ? (
                      <CheckCircle2
                        className="h-7 w-7 text-[var(--status-safe)]"
                        aria-hidden="true"
                      />
                    ) : current ? (
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-saffron)] ring-4 ring-[var(--color-saffron)]/25">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#2A1300]" />
                      </span>
                    ) : (
                      <Circle
                        className="h-7 w-7 text-[var(--text-muted)]"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={`text-sm font-extrabold ${
                          current || done
                            ? "text-[var(--text-primary)]"
                            : "text-[var(--text-muted)]"
                        }`}
                      >
                        {st.title}
                      </p>
                      {current && !isDelivered && (
                        <span className="rounded-full bg-[var(--color-saffron-tint)] px-2.5 py-0.5 text-[11px] font-bold text-[#8A4B00]">
                          {st.etaLeft} min left
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      {st.desc}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Receipt Summary (Flat & still) */}
        <aside className="surface-flat rounded-[28px] p-6 md:col-span-5">
          <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
            Order summary
          </h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Delivering to {order.address}
          </p>

          <ul className="mt-4 space-y-2.5 text-sm">
            {order.items.map(({ dish, quantity }) => (
              <li
                key={dish.id}
                className="flex justify-between gap-2 border-b border-[var(--border-flat)] pb-2"
              >
                <span className="text-[var(--text-secondary)]">
                  {quantity} × {dish.name}
                </span>
                <span className="font-bold text-[var(--text-primary)]">
                  {formatINR(dish.price * quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex justify-between text-base font-extrabold text-[var(--text-primary)]">
            <span>Total paid</span>
            <span>{formatINR(order.total)}</span>
          </div>

          <button
            type="button"
            onClick={onNewOrder}
            className="btn-secondary mt-6 w-full text-sm"
          >
            <MessageSquareHeart className="h-4 w-4" aria-hidden="true" />
            Start another Genie order
          </button>
        </aside>
      </div>
    </div>
  );
}
