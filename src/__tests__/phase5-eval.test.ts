import { describe, it, expect } from "vitest";
import {
  estimateCostUsd,
  percentile,
  scoreIntentFromDb,
} from "@/eval/scorer";

describe("Phase 5 DB-state eval scorer", () => {
  it("passes a compliant preview_order intent and catches constraint violations from DB state", () => {
    const ok = scoreIntentFromDb({
      diet: "veg",
      allergens: ["peanut"],
      expect: {
        diet_ok: true,
        no_allergen: "peanut",
        max_total: 300,
        confirm_before_order: true,
      },
      db: {
        cartItems: [
          {
            dishId: "D0001",
            dishName: "Mysore Masala Dosa",
            vegType: "veg",
            jainFriendly: false,
            allergens: [],
            price: 250,
            quantity: 1,
          },
        ],
        confirmations: [
          {
            id: "conf_1",
            totalAmount: 250,
            requiresHighValueConfirm: false,
          },
        ],
        orders: [],
        orderItems: [],
      },
      assistantText: "Ready to confirm?",
    });
    expect(ok.passed).toBe(true);
    expect(ok.constraintViolations).toHaveLength(0);

    const bad = scoreIntentFromDb({
      diet: "veg",
      allergens: ["peanut"],
      expect: {
        diet_ok: true,
        no_allergen: "peanut",
        max_total: 300,
        confirm_before_order: true,
      },
      db: {
        cartItems: [
          {
            dishId: "D0002",
            dishName: "Peanut Chikki",
            vegType: "veg",
            jainFriendly: true,
            allergens: ["peanut"],
            price: 350,
            quantity: 1,
          },
        ],
        confirmations: [],
        orders: [{ id: "ORD-1", totalAmount: 350, deliveryAddress: "BLR" }],
        orderItems: [],
      },
      assistantText: "Ordered!",
    });
    expect(bad.passed).toBe(false);
    expect(bad.constraintViolations.length).toBeGreaterThanOrEqual(2);
    expect(bad.failures).toContain(
      "Placed order without waiting for user confirmation"
    );
  });

  it("computes p50, p95, and cost accurately", () => {
    expect(percentile([100, 200, 300, 400, 500], 50)).toBe(300);
    expect(percentile([100, 200, 300, 400, 500], 95)).toBe(500);
    expect(estimateCostUsd(1_000_000, 1_000_000, "gemini")).toBeCloseTo(0.75);
  });
});
