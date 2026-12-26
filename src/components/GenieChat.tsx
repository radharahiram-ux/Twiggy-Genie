"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Loader2,
  Minus,
  Plus,
  Send,
  ShoppingBag,
  Sparkles,
  Trash2,
  Wrench,
} from "lucide-react";

interface CartItem {
  dishId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  vegType: string;
  jainFriendly: boolean;
  allergens: string[];
  etaMinutes: number;
}

interface CartState {
  restaurant: {
    id: string;
    name: string;
    city: string;
    cuisine: string;
    isOpenNow: boolean;
  } | null;
  items: CartItem[];
  totalAmount: number;
  etaMinutes: number | null;
  constraints: {
    diet?: string;
    maxTotal?: number;
    maxEtaMinutes?: number;
    excludeAllergens?: string[];
  };
}

interface GenieUserBanner {
  name: string;
  city: string;
  diet: string;
  allergens: string[];
  addressLine: string;
  defaultBudget: number | null;
}

const SAMPLE_PROMPTS = [
  "Something spicy under ₹300 in 30 minutes, no peanuts",
  "Show me top rated restaurants near me",
  "Light Jain lunch under ₹350",
];

function DietBadge({ vegType, jain }: { vegType: string; jain?: boolean }) {
  const label = jain ? "Jain" : vegType;
  const cls =
    vegType === "veg"
      ? "border-emerald-300 bg-emerald-50 text-emerald-800"
      : vegType === "egg"
        ? "border-amber-300 bg-amber-50 text-amber-800"
        : "border-rose-300 bg-rose-50 text-rose-800";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize ${cls}`}
    >
      {label}
    </span>
  );
}

function ToolTraceCard({ part }: { part: Record<string, unknown> }) {
  const [open, setOpen] = useState(false);
  const typeStr = String(part.type ?? "");
  const toolName =
    typeof part.toolName === "string"
      ? part.toolName
      : typeStr.startsWith("tool-")
        ? typeStr.slice(5)
        : "tool";
  const state = String(part.state ?? "");
  const isDone = state === "output-available";
  const isErr = state === "output-error";

  return (
    <div className="my-1.5 rounded-xl border border-stone-200 bg-stone-50 text-xs">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left font-medium text-stone-700 hover:bg-stone-100"
      >
        <span className="flex items-center gap-2">
          <Wrench className="h-3.5 w-3.5 text-orange-600" />
          <span className="font-mono">{toolName}</span>
          {isDone ? (
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
          ) : isErr ? (
            <AlertCircle className="h-3.5 w-3.5 text-red-600" />
          ) : (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-orange-600" />
          )}
        </span>
        {open ? (
          <ChevronUp className="h-3.5 w-3.5 text-stone-500" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5 text-stone-500" />
        )}
      </button>
      {open && (
        <div className="space-y-2 border-t border-stone-200 bg-white p-3 font-mono text-[11px] text-stone-700">
          {part.input !== undefined && (
            <div>
              <div className="font-semibold text-stone-500">Input</div>
              <pre className="mt-0.5 overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(part.input, null, 2)}
              </pre>
            </div>
          )}
          {part.output !== undefined && (
            <div>
              <div className="font-semibold text-stone-500">Output</div>
              <pre className="mt-0.5 max-h-48 overflow-auto whitespace-pre-wrap">
                {typeof part.output === "string"
                  ? part.output
                  : JSON.stringify(part.output, null, 2)}
              </pre>
            </div>
          )}
          {part.errorText !== undefined && (
            <div className="text-red-700">
              <div className="font-semibold">Error</div>
              <pre className="mt-0.5 whitespace-pre-wrap">
                {String(part.errorText)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function GenieChat({ user }: { user: GenieUserBanner }) {
  const [input, setInput] = useState("");
  const [cart, setCart] = useState<CartState | null>(null);
  const [cartLoading, setCartLoading] = useState(true);
  const [cartError, setCartError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const refreshCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (res.ok) {
        setCart(await res.json());
        setCartError(null);
      }
    } catch {
      setCartError("Could not refresh cart");
    } finally {
      setCartLoading(false);
    }
  }, []);

  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
    onFinish: () => {
      refreshCart();
    },
  });

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, status]);

  const isBusy = status === "submitted" || status === "streaming";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || isBusy) return;
    setInput("");
    await sendMessage({ text });
  }

  async function handleCartAction(dishId: string, quantity: number) {
    setCartError(null);
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dishId, quantity, action: "set" }),
    });
    const data = await res.json();
    if (!res.ok) {
      setCartError(data.error?.message ?? "Cart update failed");
      return;
    }
    setCart(data);
  }

  async function handleClearCart() {
    setCartError(null);
    const res = await fetch("/api/cart", { method: "DELETE" });
    if (res.ok) setCart(await res.json());
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      {/* Chat Column */}
      <section
        aria-label="Genie Ordering Chat"
        className="flex h-[75vh] min-h-[520px] flex-col rounded-2xl border border-stone-200 bg-white shadow-sm"
      >
        {/* User safety banner */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 px-4 py-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-orange-600" />
            <span className="text-sm font-semibold text-stone-900">
              Genie Assistant
            </span>
            <span className="text-xs text-stone-500">· {user.city}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 font-medium capitalize text-stone-800">
              {user.diet}
            </span>
            {user.allergens.map((a) => (
              <span
                key={a}
                className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 font-medium text-red-700"
              >
                no {a}
              </span>
            ))}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="rounded-full bg-orange-50 p-3 text-orange-600">
                <Sparkles className="h-6 w-6" />
              </div>
              <h2 className="mt-3 text-base font-semibold text-stone-900">
                What are you craving today, {user.name.split(" ")[0]}?
              </h2>
              <p className="mt-1 max-w-sm text-xs text-stone-500">
                I enforce your {user.diet} diet
                {user.allergens.length > 0
                  ? ` and exclude ${user.allergens.join(", ")}`
                  : ""}{" "}
                on every search, cart edit, and order.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {SAMPLE_PROMPTS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => sendMessage({ text: p })}
                    className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs text-stone-700 hover:border-orange-300 hover:bg-orange-50"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m: UIMessage) => {
            const isUser = m.role === "user";
            return (
              <div
                key={m.id}
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                    isUser
                      ? "bg-orange-600 text-white"
                      : "border border-stone-200 bg-stone-50 text-stone-900"
                  }`}
                >
                  {(m.parts ?? []).map((part, idx) => {
                    if (part.type === "text") {
                      return (
                        <div
                          key={idx}
                          className="whitespace-pre-wrap leading-relaxed"
                        >
                          {part.text}
                        </div>
                      );
                    }
                    if (
                      part.type === "dynamic-tool" ||
                      String(part.type).startsWith("tool-")
                    ) {
                      return (
                        <ToolTraceCard
                          key={idx}
                          part={part as unknown as Record<string, unknown>}
                        />
                      );
                    }
                    return null;
                  })}
                </div>
              </div>
            );
          })}

          {isBusy && (
            <div
              role="status"
              className="flex items-center gap-2 text-xs text-stone-500"
            >
              <Loader2 className="h-4 w-4 animate-spin text-orange-600" />
              <span>Genie is checking menus & guardrails...</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
            >
              {error.message || "Something went wrong. Please try again."}
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Input */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-stone-200 p-3"
        >
          <input
            type="text"
            aria-label="Message Twiggy Genie"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask for food, edit your cart, or say 'yes' to confirm..."
            className="flex-1 rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Send message"
            disabled={isBusy || !input.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-orange-700 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </section>

      {/* Live Cart Panel */}
      <aside
        aria-label="Live Cart"
        className="flex flex-col rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
      >
        <div className="flex items-center justify-between border-b border-stone-200 pb-3">
          <div className="flex items-center gap-2 font-semibold text-stone-900">
            <ShoppingBag className="h-4 w-4 text-orange-600" />
            <span>Live Cart</span>
          </div>
          {cart && cart.items.length > 0 && (
            <button
              type="button"
              onClick={handleClearCart}
              aria-label="Clear cart"
              className="inline-flex items-center gap-1 text-xs text-stone-500 hover:text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>

        {cartLoading ? (
          <div className="py-8 text-center text-xs text-stone-500">
            Loading cart...
          </div>
        ) : !cart || cart.items.length === 0 ? (
          <div className="py-8 text-center text-xs text-stone-500">
            Your cart is empty. Ask Genie to find dishes!
          </div>
        ) : (
          <div className="mt-3 flex-1 space-y-3">
            {cart.restaurant && (
              <div className="rounded-xl bg-stone-50 p-2.5 text-xs">
                <div className="font-semibold text-stone-900">
                  {cart.restaurant.name}
                </div>
                <div className="text-stone-500">
                  {cart.restaurant.cuisine} · {cart.restaurant.city}
                </div>
              </div>
            )}

            <ul className="divide-y divide-stone-100">
              {cart.items.map((item) => (
                <li key={item.dishId} className="py-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-medium text-stone-900">
                        {item.name}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1">
                        <DietBadge
                          vegType={item.vegType}
                          jain={item.jainFriendly}
                        />
                        {item.allergens.map((a) => (
                          <span
                            key={a}
                            className="rounded-full bg-stone-100 px-1.5 py-0.5 text-[10px] text-stone-600"
                          >
                            {a}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="text-sm font-semibold text-stone-900">
                      ₹{item.lineTotal}
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={`Decrease ${item.name}`}
                      onClick={() =>
                        handleCartAction(item.dishId, item.quantity - 1)
                      }
                      className="rounded-md border border-stone-300 p-1 text-stone-700 hover:bg-stone-50"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="min-w-[20px] text-center text-xs font-medium">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase ${item.name}`}
                      onClick={() =>
                        handleCartAction(item.dishId, item.quantity + 1)
                      }
                      className="rounded-md border border-stone-300 p-1 text-stone-700 hover:bg-stone-50"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="space-y-1.5 border-t border-stone-200 pt-3 text-sm">
              <div className="flex justify-between font-semibold text-stone-900">
                <span>Total</span>
                <span>₹{cart.totalAmount}</span>
              </div>
              {cart.etaMinutes !== null && (
                <div className="flex justify-between text-xs text-stone-600">
                  <span>Estimated ETA</span>
                  <span>{cart.etaMinutes} min</span>
                </div>
              )}
              {cart.constraints.maxTotal && (
                <div className="flex justify-between text-xs text-orange-700">
                  <span>Budget cap</span>
                  <span>≤ ₹{cart.constraints.maxTotal}</span>
                </div>
              )}
              {cart.constraints.maxEtaMinutes && (
                <div className="flex justify-between text-xs text-orange-700">
                  <span>ETA cap</span>
                  <span>≤ {cart.constraints.maxEtaMinutes} min</span>
                </div>
              )}
            </div>
          </div>
        )}

        {cartError && (
          <div
            role="alert"
            className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700"
          >
            {cartError}
          </div>
        )}
      </aside>
    </div>
  );
}
