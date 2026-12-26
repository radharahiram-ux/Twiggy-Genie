"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  KeyRound,
  LogIn,
  MessageSquareHeart,
  Navigation,
  SlidersHorizontal,
  User,
} from "lucide-react";
import type {
  AppScreen,
  CartItem,
  Dish,
  OrderRecord,
  UserPreferences,
} from "@/lib/types";
import { DEFAULT_USER, SAMPLE_DISHES } from "@/lib/data";
import { AuthScreen } from "@/components/screens/AuthScreen";
import { OnboardingScreen } from "@/components/screens/OnboardingScreen";
import { ChatScreen } from "@/components/screens/ChatScreen";
import { ConfirmationScreen } from "@/components/screens/ConfirmationScreen";
import { TrackingScreen } from "@/components/screens/TrackingScreen";
import { ProfileScreen } from "@/components/screens/ProfileScreen";
import { McpTokensScreen } from "@/components/screens/McpTokensScreen";

const SCREEN_TABS: { id: AppScreen; label: string; icon: React.ElementType }[] = [
  { id: "auth", label: "Auth", icon: LogIn },
  { id: "onboarding", label: "Onboarding", icon: SlidersHorizontal },
  { id: "chat", label: "Chat & Cart", icon: MessageSquareHeart },
  { id: "confirmation", label: "Confirm", icon: CheckCircle2 },
  { id: "tracking", label: "Tracking", icon: Navigation },
  { id: "profile", label: "Profile", icon: User },
  { id: "mcp", label: "MCP Tokens", icon: KeyRound },
];

function PrototypeInner() {
  const searchParams = useSearchParams();
  const initialScreen = (searchParams.get("screen") as AppScreen) || "chat";

  const [screen, setScreen] = useState<AppScreen>(initialScreen);
  const [user, setUser] = useState<UserPreferences>(DEFAULT_USER);
  const [cart, setCart] = useState<CartItem[]>([
    { dish: SAMPLE_DISHES[0], quantity: 1 },
  ]);
  const [order, setOrder] = useState<OrderRecord>({
    id: "TG-84291",
    items: [{ dish: SAMPLE_DISHES[0], quantity: 1 }],
    subtotal: 380,
    deliveryFee: 39,
    gst: 19,
    total: 438,
    etaMins: 26,
    address: "100 Feet Road, Indiranagar, Bengaluru",
    statusStep: 1,
    placedAt: "Just now",
  });

  useEffect(() => {
    const requested = searchParams.get("screen") as AppScreen | null;
    if (requested && SCREEN_TABS.some((t) => t.id === requested)) {
      setScreen(requested);
    }
  }, [searchParams]);

  const handleAddToCart = (dish: Dish) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.dish.id === dish.id);
      if (existing) {
        return prev.map((i) =>
          i.dish.id === dish.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { dish, quantity: 1 }];
    });
  };

  const handleUpdateQty = (dishId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.dish.id === dishId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleOrderConfirmed = (totals: {
    subtotal: number;
    deliveryFee: number;
    gst: number;
    total: number;
  }) => {
    setOrder({
      id: `TG-${Math.floor(10000 + Math.random() * 89999)}`,
      items: cart,
      ...totals,
      etaMins: 26,
      address: `Indiranagar, ${user.city}`,
      statusStep: 0,
      placedAt: "Just now",
    });
    setCart([]);
    setScreen("tracking");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-5 sm:px-6 lg:pb-14">
      {/* Prototype screen switcher bar */}
      <div
        role="tablist"
        aria-label="Prototype screens"
        className="glass-layer-1 mb-6 flex gap-1.5 overflow-x-auto rounded-2xl p-1.5"
      >
        {SCREEN_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = screen === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setScreen(tab.id)}
              className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl px-3.5 text-xs font-bold transition-all duration-150 ${
                active
                  ? "bg-[var(--color-plum)] text-[#FFF6E9] shadow-sm dark:bg-[var(--color-saffron)] dark:text-[#2A1300]"
                  : "text-[var(--text-secondary)] hover:bg-black/5 dark:hover:bg-white/10"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{tab.label}</span>
              {tab.id === "chat" && cart.length > 0 && (
                <span className="rounded-full bg-[#FF9F1C] px-1.5 py-0.5 text-[10px] font-extrabold text-[#2A1300]">
                  {cart.reduce((s, i) => s + i.quantity, 0)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active screen */}
      {screen === "auth" && (
        <AuthScreen
          initialName={user.name}
          initialEmail={user.email}
          onComplete={(name, email) => {
            setUser((prev) => ({ ...prev, name, email }));
            setScreen("onboarding");
          }}
        />
      )}

      {screen === "onboarding" && (
        <OnboardingScreen
          user={user}
          onChange={setUser}
          onContinue={() => setScreen("chat")}
        />
      )}

      {screen === "chat" && (
        <ChatScreen
          user={user}
          cart={cart}
          onAddToCart={handleAddToCart}
          onUpdateQty={handleUpdateQty}
          onClearCart={() => setCart([])}
          onGoToConfirm={() => setScreen("confirmation")}
        />
      )}

      {screen === "confirmation" && (
        <ConfirmationScreen
          items={cart}
          user={user}
          onBackToChat={() => setScreen("chat")}
          onOrderConfirmed={handleOrderConfirmed}
        />
      )}

      {screen === "tracking" && (
        <TrackingScreen
          order={order}
          onAdvanceStep={() =>
            setOrder((prev) => ({
              ...prev,
              statusStep: Math.min(4, prev.statusStep + 1),
            }))
          }
          onResetStep={() =>
            setOrder((prev) => ({ ...prev, statusStep: 0 }))
          }
          onNewOrder={() => setScreen("chat")}
        />
      )}

      {screen === "profile" && (
        <ProfileScreen user={user} onChange={setUser} />
      )}

      {screen === "mcp" && <McpTokensScreen />}
    </div>
  );
}

export default function AppPrototypePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12">
          <div className="skeleton h-12 w-full rounded-2xl" />
          <div className="skeleton mt-6 h-96 w-full rounded-3xl" />
        </div>
      }
    >
      <PrototypeInner />
    </Suspense>
  );
}
