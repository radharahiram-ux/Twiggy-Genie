import { describe, it, expect } from "vitest";
import type { UIMessage } from "ai";
import {
  evaluateConfirmationGate,
  isExplicitYes,
} from "@/lib/genie/confirmation-gate";

function userMsg(id: string, text: string): UIMessage {
  return {
    id,
    role: "user",
    parts: [{ type: "text", text }],
  };
}

function previewMsg(
  id: string,
  confirmationId: string,
  totalAmount: number,
  requiresHighValueConfirm: boolean
): UIMessage {
  return {
    id,
    role: "assistant",
    parts: [
      {
        type: "tool-preview_order",
        toolCallId: `call_${id}`,
        state: "output-available",
        input: {},
        output: {
          structuredContent: {
            confirmationId,
            totalAmount,
            requiresHighValueConfirm,
          },
        },
      } as unknown as UIMessage["parts"][number],
      {
        type: "text",
        text: `Preview ready: ₹${totalAmount}. Say yes to confirm.`,
      },
    ],
  };
}

describe("Genie server-side confirmation gate", () => {
  it("recognizes explicit yes and rejects negations", () => {
    expect(isExplicitYes("yes")).toBe(true);
    expect(isExplicitYes("Yes, place the order")).toBe(true);
    expect(isExplicitYes("confirm")).toBe(true);
    expect(isExplicitYes("no, cancel it")).toBe(false);
    expect(isExplicitYes("wait, make it two instead")).toBe(false);
  });

  it("locks place_order when no preview_order was shown in an earlier turn", () => {
    const gate = evaluateConfirmationGate([userMsg("1", "yes, place order")]);
    expect(gate.allowPlaceOrder).toBe(false);
  });

  it("unlocks place_order only when preview was shown earlier AND latest user says yes", () => {
    const messages = [
      userMsg("1", "order masala dosa"),
      previewMsg("2", "conf_123", 250, false),
      userMsg("3", "yes"),
    ];
    const gate = evaluateConfirmationGate(messages);
    expect(gate.allowPlaceOrder).toBe(true);
    expect(gate.allowHighValueConfirm).toBe(false);
    expect(gate.pendingPreview?.confirmationId).toBe("conf_123");

    // If user instead says "swap to idli", place_order stays locked
    const editGate = evaluateConfirmationGate([
      userMsg("1", "order masala dosa"),
      previewMsg("2", "conf_123", 250, false),
      userMsg("3", "no, swap to idli"),
    ]);
    expect(editGate.allowPlaceOrder).toBe(false);
  });

  it("requires TWO separate user confirmation turns when total > ₹2,000", () => {
    const afterFirstYes = [
      userMsg("1", "order 10 paneer biryanis"),
      previewMsg("2", "conf_big", 2500, true),
      userMsg("3", "yes"),
    ];
    const g1 = evaluateConfirmationGate(afterFirstYes);
    expect(g1.allowPlaceOrder).toBe(false);
    expect(g1.confirmTurnsSincePreview).toBe(1);

    const afterSecondYes = [
      ...afterFirstYes,
      {
        id: "4",
        role: "assistant" as const,
        parts: [
          {
            type: "text" as const,
            text: "This order is ₹2500 (over ₹2000). Please confirm once more.",
          },
        ],
      },
      userMsg("5", "yes, confirm"),
    ];
    const g2 = evaluateConfirmationGate(afterSecondYes);
    expect(g2.allowPlaceOrder).toBe(true);
    expect(g2.allowHighValueConfirm).toBe(true);
    expect(g2.confirmTurnsSincePreview).toBe(2);
  });
});
