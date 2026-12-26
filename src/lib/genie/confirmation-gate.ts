import type { UIMessage } from "ai";

export interface PreviewSummary {
  confirmationId: string;
  totalAmount: number;
  requiresHighValueConfirm: boolean;
}

export interface ConfirmationGateState {
  allowPlaceOrder: boolean;
  allowHighValueConfirm: boolean;
  pendingPreview: PreviewSummary | null;
  confirmTurnsSincePreview: number;
  gateNote: string;
}

const AFFIRMATIVE_RE =
  /^(yes|yeah|yep|yup|sure|ok|okay|confirm|confirmed|go ahead|place it|place order|place the order|do it|proceed|haan|ha)\b/i;
const AFFIRMATIVE_PHRASE_RE =
  /\b(yes,?\s*(place|confirm|order|go ahead|do it)|confirm\s*(the\s*)?(order|high[- ]?value)|place\s*(the\s*)?order|go ahead\s*(and\s*)?(place|order))\b/i;
const NEGATIVE_RE =
  /\b(no|not|don't|dont|do not|cancel|wait|change|stop|hold|never mind|instead|swap|remove)\b/i;

export function isExplicitYes(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  if (NEGATIVE_RE.test(trimmed)) return false;
  return AFFIRMATIVE_RE.test(trimmed) || AFFIRMATIVE_PHRASE_RE.test(trimmed);
}

export function extractUserText(msg: UIMessage): string {
  return (msg.parts ?? [])
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join(" ")
    .trim();
}

function parsePreviewOutput(output: unknown): PreviewSummary | null {
  if (!output) return null;
  let obj: unknown = output;
  if (typeof output === "string") {
    try {
      obj = JSON.parse(output);
    } catch {
      return null;
    }
  }
  if (typeof obj !== "object" || obj === null) return null;
  const rec = obj as Record<string, unknown>;

  // Handle MCP tool output shape: { structuredContent } or { content: [{ text }] } or raw object
  if (rec.structuredContent && typeof rec.structuredContent === "object") {
    return parsePreviewOutput(rec.structuredContent);
  }
  if (Array.isArray(rec.content) && rec.content[0]?.text) {
    return parsePreviewOutput(rec.content[0].text);
  }

  if (
    typeof rec.confirmationId === "string" &&
    typeof rec.totalAmount === "number"
  ) {
    return {
      confirmationId: rec.confirmationId,
      totalAmount: rec.totalAmount,
      requiresHighValueConfirm: Boolean(rec.requiresHighValueConfirm),
    };
  }
  return null;
}

function extractToolName(part: Record<string, unknown>): string | null {
  if (typeof part.toolName === "string") return part.toolName;
  if (typeof part.type === "string" && part.type.startsWith("tool-")) {
    return part.type.slice("tool-".length);
  }
  return null;
}

/**
 * Evaluates conversation history on the server to decide if `place_order`
 * may be exposed to the model for this turn.
 *
 * Rules:
 * - A `preview_order` result must have been shown in an EARLIER turn.
 * - The latest user message must clearly confirm ("yes", "confirm", etc.).
 * - If total > ₹2,000 (`requiresHighValueConfirm`), TWO separate user
 *   confirmation turns after the preview are required.
 */
export function evaluateConfirmationGate(
  messages: UIMessage[]
): ConfirmationGateState {
  const lastUserIdx = [...messages]
    .map((m, idx) => (m.role === "user" ? idx : -1))
    .filter((idx) => idx >= 0)
    .pop();

  if (lastUserIdx === undefined) {
    return {
      allowPlaceOrder: false,
      allowHighValueConfirm: false,
      pendingPreview: null,
      confirmTurnsSincePreview: 0,
      gateNote:
        "place_order is LOCKED. No user confirmation turn is present.",
    };
  }

  let latestPreview: PreviewSummary | null = null;
  let previewMsgIdx = -1;

  // Scan strictly BEFORE the latest user message
  for (let i = 0; i < lastUserIdx; i++) {
    const msg = messages[i];
    if (msg.role !== "assistant") continue;
    for (const part of msg.parts ?? []) {
      const p = part as unknown as Record<string, unknown>;
      const toolName = extractToolName(p);
      if (toolName === "preview_order" && p.state === "output-available") {
        const parsed = parsePreviewOutput(p.output);
        if (parsed) {
          latestPreview = parsed;
          previewMsgIdx = i;
        }
      }
      if (
        toolName === "place_order" &&
        p.state === "output-available" &&
        latestPreview
      ) {
        // Order already placed after this preview
        latestPreview = null;
        previewMsgIdx = -1;
      }
    }
  }

  if (!latestPreview || previewMsgIdx < 0) {
    return {
      allowPlaceOrder: false,
      allowHighValueConfirm: false,
      pendingPreview: null,
      confirmTurnsSincePreview: 0,
      gateNote:
        "place_order is LOCKED because no active preview_order was shown in an earlier turn. Call preview_order and ask the user to confirm.",
    };
  }

  // Count user confirmation turns strictly after previewMsgIdx up to lastUserIdx
  let confirmTurns = 0;
  for (let i = previewMsgIdx + 1; i <= lastUserIdx; i++) {
    const msg = messages[i];
    if (msg.role === "user" && isExplicitYes(extractUserText(msg))) {
      confirmTurns += 1;
    }
  }

  const latestUserText = extractUserText(messages[lastUserIdx]);
  const latestIsYes = isExplicitYes(latestUserText);

  if (!latestIsYes) {
    return {
      allowPlaceOrder: false,
      allowHighValueConfirm: false,
      pendingPreview: latestPreview,
      confirmTurnsSincePreview: confirmTurns,
      gateNote:
        "place_order is LOCKED because the latest user message is not an explicit confirmation. Ask the user to say 'yes' to confirm.",
    };
  }

  if (latestPreview.requiresHighValueConfirm && confirmTurns < 2) {
    return {
      allowPlaceOrder: false,
      allowHighValueConfirm: false,
      pendingPreview: latestPreview,
      confirmTurnsSincePreview: confirmTurns,
      gateNote: `place_order is LOCKED: order total ₹${latestPreview.totalAmount} exceeds ₹2,000 and has ${confirmTurns}/2 confirmations. Ask the user for a SECOND explicit confirmation before placing.`,
    };
  }

  return {
    allowPlaceOrder: true,
    allowHighValueConfirm: latestPreview.requiresHighValueConfirm,
    pendingPreview: latestPreview,
    confirmTurnsSincePreview: confirmTurns,
    gateNote: latestPreview.requiresHighValueConfirm
      ? `place_order is UNLOCKED with confirmHighValue=true for confirmationId ${latestPreview.confirmationId}.`
      : `place_order is UNLOCKED for confirmationId ${latestPreview.confirmationId}.`,
  };
}
