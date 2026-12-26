"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Minus,
  Plus,
  RefreshCw,
  SearchX,
  Send,
  ShoppingBag,
  Store,
  Trash2,
  WifiOff,
  X,
} from "lucide-react";
import type {
  CartItem,
  ChatMessage,
  Dish,
  GenieState,
  UserPreferences,
} from "@/lib/types";
import { SAMPLE_DISHES, checkDishSafety, formatINR } from "@/lib/data";
import { GenieMascot } from "@/components/GenieMascot";
import { DishCard } from "@/components/DishCard";
import { BudgetMeter } from "@/components/Badges";
import { ToolTrace } from "@/components/ToolTrace";
import { useTheme } from "@/components/ThemeProvider";

interface ChatScreenProps {
  user: UserPreferences;
  cart: CartItem[];
  onAddToCart: (dish: Dish) => void;
  onUpdateQty: (dishId: string, delta: number) => void;
  onClearCart: () => void;
  onGoToConfirm: () => void;
}

const QUICK_REPLIES = [
  "Safe dinner under ₹450",
  "Jain no-onion options",
  "Show a blocked allergen dish",
  "Feast platter above ₹2,000",
  "Check closed restaurant",
  "Simulate network error",
];

function useCountUp(target: number, disabled: boolean) {
  const [display, setDisplay] = useState(target);
  const prevRef = useRef(target);

  useEffect(() => {
    if (disabled || prevRef.current === target) {
      setDisplay(target);
      prevRef.current = target;
      return;
    }
    const start = prevRef.current;
    const diff = target - start;
    const startTime = performance.now();
    const duration = 280;
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(start + diff * eased));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        prevRef.current = target;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, disabled]);

  return display;
}

interface FlyGhost {
  id: number;
  emoji: string;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
}

export function ChatScreen({
  user,
  cart,
  onAddToCart,
  onUpdateQty,
  onClearCart,
  onGoToConfirm,
}: ChatScreenProps) {
  const { reducedMotion } = useTheme();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [mobileCartOpen, setMobileCartOpen] = useState(false);
  const [cartBounce, setCartBounce] = useState(false);
  const [genieState, setGenieState] = useState<GenieState>("idle");
  const [flyGhosts, setFlyGhosts] = useState<FlyGhost[]>([]);
  const desktopCartBtnRef = useRef<HTMLDivElement>(null);
  const mobileCartBtnRef = useRef<HTMLButtonElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const subtotal = cart.reduce(
    (sum, item) => sum + item.dish.price * item.quantity,
    0
  );
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const animatedSubtotal = useCountUp(subtotal, reducedMotion);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "m-welcome",
      role: "genie",
      genieState: "idle",
      timestamp: "Just now",
      text: `Vanakkam ${user.name.split(" ")[0]}! I've locked in your ${user.diet.toUpperCase()} diet guardrail, blocked ${
        user.allergens.length > 0 ? user.allergens.join(" & ") : "no allergens"
      }, and set your budget to ${formatINR(user.budget)}. Here are two verified safe picks to start:`,
      dishes: [SAMPLE_DISHES[0], SAMPLE_DISHES[1]],
      toolTrace: [
        {
          id: "t1",
          tool: "policy.load_user_guardrails",
          status: "pass",
          durationMs: 42,
          summary: `Loaded ${user.diet.toUpperCase()} diet and ${user.allergens.length} allergen rule(s)`,
          detail: `city=${user.city}; budget_inr=${user.budget}`,
        },
        {
          id: "t2",
          tool: "catalog.filter_safe_dishes",
          status: "pass",
          durationMs: 118,
          summary: "Returned 2 open, verified-safe dishes",
          detail: "excluded_allergens_matched=true; open_only=true",
        },
      ],
      quickReplies: QUICK_REPLIES.slice(0, 4),
    },
  ]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }, [messages, loading, reducedMotion]);

  const handleDishAdd = (dish: Dish, sourceRect?: DOMRect) => {
    onAddToCart(dish);
    setGenieState("success");

    // Launch curved fly-to-cart ghost when motion is enabled
    if (!reducedMotion && sourceRect) {
      const targetEl =
        window.innerWidth >= 1024
          ? desktopCartBtnRef.current
          : mobileCartBtnRef.current;
      const targetRect = targetEl?.getBoundingClientRect();
      if (targetRect) {
        const ghostId = Date.now() + Math.random();
        setFlyGhosts((prev) => [
          ...prev,
          {
            id: ghostId,
            emoji: dish.emoji,
            startX: sourceRect.left + sourceRect.width / 2,
            startY: sourceRect.top + sourceRect.height / 2,
            dx:
              targetRect.left +
              targetRect.width / 2 -
              (sourceRect.left + sourceRect.width / 2),
            dy:
              targetRect.top +
              targetRect.height / 2 -
              (sourceRect.top + sourceRect.height / 2),
          },
        ]);
        window.setTimeout(() => {
          setFlyGhosts((prev) => prev.filter((g) => g.id !== ghostId));
        }, 600);
      }
    }

    // Bounce cart once
    if (!reducedMotion) {
      setCartBounce(true);
      window.setTimeout(() => setCartBounce(false), 480);
    }
    window.setTimeout(() => setGenieState("idle"), 1400);
  };

  const buildGenieReply = (query: string): ChatMessage => {
    const q = query.toLowerCase();
    const id = `m-${Date.now()}`;

    if (q.includes("network") || q.includes("error")) {
      return {
        id,
        role: "genie",
        genieState: "warning",
        timestamp: "Now",
        text: "I couldn't reach the menu guardrail service right now.",
        stateCard: "network-error",
        toolTrace: [
          {
            id: "err-1",
            tool: "catalog.search_safe",
            status: "blocked",
            durationMs: 2400,
            summary: "Request timed out (504 Gateway Timeout)",
            detail: "fail_closed=true (no unverified dish shown)",
          },
        ],
      };
    }

    if (q.includes("closed")) {
      return {
        id,
        role: "genie",
        genieState: "warning",
        timestamp: "Now",
        text: "Bombay Brass is closed right now, so I paused ordering on their dishes and kept open kitchens ready below.",
        dishes: [SAMPLE_DISHES[6], SAMPLE_DISHES[4]],
        stateCard: "restaurant-closed",
        toolTrace: [
          {
            id: "cl-1",
            tool: "kitchen.check_hours",
            status: "warn",
            durationMs: 65,
            summary: "Bombay Brass closed (reopens 7:00 PM)",
            detail: "alternative_suggested=Tiffin Studio",
          },
        ],
      };
    }

    if (q.includes("blocked") || q.includes("peanut") || q.includes("prawn")) {
      const blockedDish =
        SAMPLE_DISHES.find((d) => checkDishSafety(d, user) !== null) ??
        SAMPLE_DISHES[2];
      return {
        id,
        role: "genie",
        genieState: "warning",
        timestamp: "Now",
        text: "My server guardrail caught a safety conflict! I've blocked this dish and paired a verified safe alternative right beside it.",
        dishes: [blockedDish, SAMPLE_DISHES[4]],
        toolTrace: [
          {
            id: "blk-1",
            tool: "guardrail.verify_allergens",
            status: "blocked",
            durationMs: 54,
            summary: `Blocked ${blockedDish.name}`,
            detail: `matched_rule=${checkDishSafety(blockedDish, user)?.label ?? "policy_block"}`,
          },
          {
            id: "blk-2",
            tool: "catalog.find_safe_swap",
            status: "pass",
            durationMs: 92,
            summary: "Found safe substitute: Crispy Ghee Roast Masala Dosa",
            detail: "all_rules_pass=true",
          },
        ],
      };
    }

    if (q.includes("feast") || q.includes("2,000") || q.includes("2000") || q.includes("platter")) {
      return {
        id,
        role: "genie",
        genieState: "idle",
        timestamp: "Now",
        text: "Here's a celebration platter for 4–5 people. Note: because it totals above ₹2,000, checkout will require a second explicit confirmation step.",
        dishes: [SAMPLE_DISHES[5]],
        stateCard: SAMPLE_DISHES[5].price > user.budget ? "over-budget" : "none",
        toolTrace: [
          {
            id: "fv-1",
            tool: "guardrail.check_order_value",
            status: "warn",
            durationMs: 39,
            summary: "High-value order threshold triggered (> ₹2,000)",
            detail: "double_confirmation_required=true",
          },
        ],
      };
    }

    if (q.includes("jain")) {
      return {
        id,
        role: "genie",
        genieState: "success",
        timestamp: "Now",
        text: "These dishes are certified Jain — zero onion, garlic, or root vegetables.",
        dishes: [SAMPLE_DISHES[1], SAMPLE_DISHES[7]],
        toolTrace: [
          {
            id: "jn-1",
            tool: "guardrail.verify_jain",
            status: "pass",
            durationMs: 88,
            summary: "Verified 2 strict Jain kitchens",
            detail: "root_veg=false; onion=false; garlic=false",
          },
        ],
      };
    }

    if (q.includes("no result") || q.includes("xyz") || q.includes("sushi")) {
      return {
        id,
        role: "genie",
        genieState: "idle",
        timestamp: "Now",
        text: "I couldn't find a safe match for that exact request.",
        stateCard: "no-results",
        toolTrace: [
          {
            id: "nr-1",
            tool: "catalog.search_safe",
            status: "warn",
            durationMs: 112,
            summary: "0 dishes matched query + active guardrails",
            detail: "relaxed_guardrails=false (never auto-relaxed)",
          },
        ],
      };
    }

    return {
      id,
      role: "genie",
      genieState: "success",
      timestamp: "Now",
      text: `Found safe, open options around ${user.city} that respect your ${user.diet.toUpperCase()} diet and ${formatINR(user.budget)} budget:`,
      dishes: [SAMPLE_DISHES[0], SAMPLE_DISHES[4]],
      toolTrace: [
        {
          id: "ok-1",
          tool: "catalog.search_safe",
          status: "pass",
          durationMs: 104,
          summary: "Filtered & ranked 2 safe dishes",
          detail: `diet=${user.diet}; allergens_blocked=${user.allergens.length}`,
        },
      ],
    };
  };

  const sendMessage = (textToSend?: string) => {
    const clean = (textToSend ?? input).trim();
    if (!clean || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: clean,
      timestamp: "Now",
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    setGenieState("thinking");

    const delay = reducedMotion ? 120 : 650;
    window.setTimeout(() => {
      const reply = buildGenieReply(clean);
      setMessages((prev) => [...prev, reply]);
      setLoading(false);
      setGenieState(reply.genieState ?? "idle");
    }, delay);
  };

  const CartPanelContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-[var(--border-glass)] pb-3">
        <div
          ref={desktopCartBtnRef}
          className={`flex items-center gap-2 ${cartBounce ? "animate-cart-bounce" : ""}`}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-plum)] text-[#FF9F1C]">
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-extrabold text-[var(--text-primary)]">
              Live Cart ({itemCount})
            </h2>
            <p className="text-[11px] font-semibold text-[var(--text-muted)]">
              Tap confirm next to order
            </p>
          </div>
        </div>
        {cart.length > 0 && (
          <button
            type="button"
            onClick={onClearCart}
            aria-label="Clear cart"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-black/5 hover:text-[var(--status-danger)] dark:hover:bg-white/10"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Budget meter */}
      <div className="mt-3">
        <BudgetMeter spent={subtotal} budget={user.budget} />
      </div>

      {/* Items */}
      <div className="mt-3 flex-1 space-y-2.5 overflow-y-auto pr-1">
        {cart.length === 0 ? (
          <div className="surface-flat flex flex-col items-center justify-center rounded-2xl p-6 text-center">
            <ShoppingBag className="h-8 w-8 text-[var(--text-muted)]" aria-hidden="true" />
            <p className="mt-2 text-sm font-bold text-[var(--text-primary)]">
              Your cart is empty
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Tap &ldquo;Add&rdquo; on any verified-safe dish card to fly it in.
            </p>
          </div>
        ) : (
          cart.map(({ dish, quantity }) => (
            <div
              key={dish.id}
              className="surface-flat flex items-center justify-between gap-2 rounded-2xl p-3"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-extrabold text-[var(--text-primary)]">
                  {dish.name}
                </p>
                <p className="text-[11px] font-semibold text-[var(--text-muted)]">
                  {formatINR(dish.price)} each
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onUpdateQty(dish.id, -1)}
                  aria-label={`Decrease quantity of ${dish.name}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="w-5 text-center text-xs font-extrabold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateQty(dish.id, 1)}
                  aria-label={`Increase quantity of ${dish.name}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer total + explicit next step */}
      <div className="mt-4 border-t border-[var(--border-glass)] pt-3">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-bold text-[var(--text-secondary)]">
            Subtotal
          </span>
          <span className="text-xl font-extrabold tabular-nums text-[var(--text-primary)]">
            {formatINR(animatedSubtotal)}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setMobileCartOpen(false);
            onGoToConfirm();
          }}
          disabled={cart.length === 0}
          className="btn-flat-confirm w-full"
        >
          Review Bill &amp; Confirm
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="relative mx-auto max-w-7xl">
      {/* Flying dish ghosts */}
      {flyGhosts.map((g) => (
        <div
          key={g.id}
          aria-hidden="true"
          className="fly-ghost pointer-events-none fixed z-[90] flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-saffron)] text-2xl shadow-lg"
          style={
            {
              left: g.startX - 22,
              top: g.startY - 22,
              ["--dx" as string]: `${g.dx}px`,
              ["--dy" as string]: `${g.dy}px`,
            } as React.CSSProperties
          }
        >
          {g.emoji}
        </div>
      ))}

      <div className="grid gap-5 lg:grid-cols-12">
        {/* CHAT COLUMN */}
        <section className="glass-layer-1 flex min-h-[680px] flex-col rounded-[28px] p-4 sm:p-5 lg:col-span-8">
          {/* Chat Header */}
          <div className="flex items-center justify-between gap-3 border-b border-[var(--border-glass)] pb-3">
            <div className="flex items-center gap-3">
              <GenieMascot state={genieState} size={50} />
              <div>
                <h1 className="text-base font-extrabold text-[var(--text-primary)]">
                  Twiggy Genie Chat
                </h1>
                <p className="text-xs font-semibold text-[var(--text-secondary)]">
                  {user.diet.toUpperCase()} · {user.city} ·{" "}
                  {user.allergens.length > 0
                    ? `Blocking ${user.allergens.join(", ")}`
                    : "No allergens blocked"}
                </p>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-5 overflow-y-auto py-4 pr-1 max-h-[540px]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.role === "user" ? (
                  <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[var(--color-plum)] px-4 py-3 text-sm font-medium text-[#FFF6E9] shadow-sm">
                    {msg.text}
                  </div>
                ) : (
                  <div className="w-full max-w-[96%] space-y-2.5">
                    <div className="glass-layer-2 rounded-2xl rounded-tl-sm px-4 py-3 text-sm leading-relaxed text-[var(--text-primary)]">
                      {msg.text}
                    </div>

                    {/* State Cards */}
                    {msg.stateCard === "network-error" && (
                      <div
                        role="alert"
                        className="surface-flat rounded-2xl border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] p-4 text-xs text-[var(--status-danger)]"
                      >
                        <div className="flex items-start gap-2.5">
                          <WifiOff className="h-5 w-5 shrink-0" aria-hidden="true" />
                          <div>
                            <p className="font-extrabold">
                              Network error — fail-closed protection active
                            </p>
                            <p className="mt-0.5">
                              We won&apos;t show unverified dishes while the
                              guardrail server is unreachable.
                            </p>
                            <button
                              type="button"
                              onClick={() => sendMessage("Safe dinner under ₹450")}
                              className="btn-secondary mt-3 min-h-[40px] text-xs"
                            >
                              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                              Retry safe search
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {msg.stateCard === "no-results" && (
                      <div className="surface-flat rounded-2xl p-4 text-xs text-[var(--text-secondary)]">
                        <div className="flex items-start gap-2.5">
                          <SearchX className="h-5 w-5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                          <div>
                            <p className="font-extrabold text-[var(--text-primary)]">
                              No safe matches found
                            </p>
                            <p className="mt-0.5">
                              We kept your guardrails locked. Try a broader
                              cuisine or raise your ₹ budget slightly.
                            </p>
                            <button
                              type="button"
                              onClick={() => sendMessage("Safe dinner under ₹450")}
                              className="btn-secondary mt-3 min-h-[40px] text-xs"
                            >
                              Show popular safe picks
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {msg.stateCard === "over-budget" && (
                      <div
                        role="alert"
                        className="surface-flat rounded-2xl border-[var(--status-warn-border)] bg-[var(--status-warn-bg)] p-3.5 text-xs text-[var(--status-warn)]"
                      >
                        <div className="flex items-center gap-2 font-bold">
                          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>
                            Above your {formatINR(user.budget)} meal budget —
                            checkout will also require a 2nd confirmation step.
                          </span>
                        </div>
                      </div>
                    )}

                    {msg.stateCard === "restaurant-closed" && (
                      <div
                        role="status"
                        className="surface-flat rounded-2xl border-[var(--status-warn-border)] bg-[var(--status-warn-bg)] p-3.5 text-xs text-[var(--status-warn)]"
                      >
                        <div className="flex items-center gap-2 font-bold">
                          <Store className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>
                            Kitchen closed — showing an open alternative below.
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Dish cards inside replies */}
                    {msg.dishes && msg.dishes.length > 0 && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {msg.dishes.map((dish) => {
                          const qty =
                            cart.find((c) => c.dish.id === dish.id)?.quantity ??
                            0;
                          return (
                            <DishCard
                              key={dish.id}
                              dish={dish}
                              user={user}
                              quantityInCart={qty}
                              onAdd={handleDishAdd}
                              onAskAlternative={() =>
                                sendMessage("Safe dinner under ₹450")
                              }
                            />
                          );
                        })}
                      </div>
                    )}

                    {/* Collapsible tool trace */}
                    {msg.toolTrace && <ToolTrace steps={msg.toolTrace} />}
                  </div>
                )}
              </div>
            ))}

            {/* Skeleton loader when streaming */}
            {loading && (
              <div className="space-y-2.5 max-w-[80%]" aria-live="polite" aria-label="Genie is thinking">
                <div className="glass-layer-2 rounded-2xl p-4 space-y-2">
                  <div className="skeleton h-3.5 w-3/4 rounded-full" />
                  <div className="skeleton h-3.5 w-1/2 rounded-full" />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="skeleton h-40 rounded-3xl" />
                  <div className="skeleton h-40 rounded-3xl hidden sm:block" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick-reply chips */}
          <div className="flex gap-2 overflow-x-auto border-t border-[var(--border-glass)] py-3">
            {QUICK_REPLIES.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendMessage(chip)}
                className="inline-flex min-h-[40px] shrink-0 items-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-glass-2)] px-3.5 text-xs font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--color-saffron)] hover:bg-[var(--color-saffron-tint)] dark:hover:bg-[#3A2208]"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2"
          >
            <label htmlFor="chat-input" className="sr-only">
              Ask Twiggy Genie for food suggestions
            </label>
            <input
              id="chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask for Jain, spicy, comfort food, or test a guardrail…"
              className="min-h-[48px] flex-1 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-flat)] px-4 text-sm text-[var(--text-primary)]"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="btn-primary h-12 w-12 shrink-0 px-0"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </section>

        {/* DESKTOP LIVE CART PANEL */}
        <aside className="hidden lg:block lg:col-span-4">
          <div className="glass-layer-2 sticky top-28 rounded-[28px] p-5 max-h-[680px]">
            {CartPanelContent}
          </div>
        </aside>
      </div>

      {/* MOBILE STICKY CART BUTTON */}
      <div className="fixed bottom-4 inset-x-4 z-40 lg:hidden">
        <button
          ref={mobileCartBtnRef}
          type="button"
          onClick={() => setMobileCartOpen(true)}
          className={`btn-plum w-full min-h-[52px] justify-between px-5 shadow-[var(--shadow-3)] ${
            cartBounce ? "animate-cart-bounce" : ""
          }`}
        >
          <span className="inline-flex items-center gap-2 text-sm font-extrabold">
            <ShoppingBag className="h-5 w-5 text-[#FF9F1C]" aria-hidden="true" />
            Cart ({itemCount})
          </span>
          <span className="text-base font-extrabold tabular-nums">
            {formatINR(animatedSubtotal)}
          </span>
        </button>
      </div>

      {/* MOBILE BOTTOM SHEET CART */}
      {mobileCartOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart"
          className="fixed inset-0 z-50 flex items-end bg-black/50 backdrop-blur-sm lg:hidden"
        >
          <div className="glass-layer-3 max-h-[82vh] w-full rounded-t-[32px] p-5 overflow-y-auto">
            <div className="mb-3 flex items-center justify-between">
              <div className="mx-auto h-1.5 w-12 rounded-full bg-[var(--border-strong)]" />
              <button
                type="button"
                onClick={() => setMobileCartOpen(false)}
                aria-label="Close cart"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-glass)] bg-[var(--bg-flat)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {CartPanelContent}
          </div>
        </div>
      )}
    </div>
  );
}
