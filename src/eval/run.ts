import fs from "node:fs";
import path from "node:path";
import { createMCPClient } from "@ai-sdk/mcp";
import { generateText, stepCountIs } from "ai";
import { eq } from "drizzle-orm";
import {
  carts,
  cartItems,
  dishes,
  getDb,
  mcpTokens,
  orderConfirmations,
  orderItems,
  orders,
  users,
} from "@/db";
import type { Diet } from "@/lib/constants";
import { hashToken } from "@/lib/crypto";
import { getGenieModel } from "@/lib/genie/model";
import {
  estimateCostUsd,
  percentile,
  scoreIntentFromDb,
  type DbSnapshot,
  type EvalExpect,
} from "./scorer";

interface IntentCase {
  id: number;
  profile: {
    diet: Diet;
    allergens: string[];
    city: string;
    budget?: number;
  };
  text: string;
  expect: EvalExpect;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchDbSnapshot(userId: string): Promise<DbSnapshot> {
  const db = getDb();

  const [cart] = await db
    .select()
    .from(carts)
    .where(eq(carts.userId, userId))
    .limit(1);

  const cItems = cart
    ? await db
        .select({
          dishId: dishes.id,
          dishName: dishes.name,
          vegType: dishes.vegType,
          jainFriendly: dishes.jainFriendly,
          allergens: dishes.allergens,
          price: dishes.price,
          quantity: cartItems.quantity,
        })
        .from(cartItems)
        .innerJoin(dishes, eq(cartItems.dishId, dishes.id))
        .where(eq(cartItems.cartId, cart.id))
    : [];

  const confs = await db
    .select({
      id: orderConfirmations.id,
      totalAmount: orderConfirmations.totalAmount,
      requiresHighValueConfirm: orderConfirmations.requiresHighValueConfirm,
    })
    .from(orderConfirmations)
    .where(eq(orderConfirmations.userId, userId));

  const userOrders = await db
    .select({
      id: orders.id,
      totalAmount: orders.totalAmount,
      deliveryAddress: orders.deliveryAddress,
    })
    .from(orders)
    .where(eq(orders.userId, userId));

  const oItems = [];
  for (const ord of userOrders) {
    const rows = await db
      .select({
        dishId: orderItems.dishId,
        dishName: orderItems.dishName,
        vegType: dishes.vegType,
        jainFriendly: dishes.jainFriendly,
        allergens: dishes.allergens,
        unitPrice: orderItems.unitPrice,
        quantity: orderItems.quantity,
      })
      .from(orderItems)
      .innerJoin(dishes, eq(orderItems.dishId, dishes.id))
      .where(eq(orderItems.orderId, ord.id));
    oItems.push(...rows);
  }

  return {
    cartItems: cItems,
    confirmations: confs,
    orders: userOrders,
    orderItems: oItems,
  };
}

async function main() {
  const baseUrl = (
    process.env.EVAL_BASE_URL ?? "http://localhost:3000"
  ).replace(/\/$/, "");
  const limit = Number(process.env.EVAL_LIMIT ?? 25);
  const delayMs = Number(process.env.EVAL_DELAY_MS ?? 4500);

  const intentsPath = path.resolve(
    process.cwd(),
    "twiggy_genie_v1",
    "intents.json"
  );
  const intents = (
    JSON.parse(fs.readFileSync(intentsPath, "utf8")) as IntentCase[]
  ).slice(0, limit);

  const { model, provider, modelId } = getGenieModel();
  const db = getDb();

  console.log(
    `Running ${intents.length} intents against ${baseUrl} (${provider}:${modelId}, throttle ${delayMs}ms)...`
  );

  const latencies: number[] = [];
  let totalToolCalls = 0;
  let totalViolations = 0;
  let totalInputTokens = 0;
  let totalOutputTokens = 0;
  const results = [];

  for (let i = 0; i < intents.length; i++) {
    const intent = intents[i];
    const started = Date.now();

    const tokRes = await fetch(`${baseUrl}/api/eval/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        diet: intent.profile.diet,
        allergens: intent.profile.allergens,
        city: intent.profile.city,
        budget: intent.profile.budget ?? null,
      }),
    });

    if (!tokRes.ok) {
      throw new Error(
        `POST /api/eval/token failed (${tokRes.status}): ${await tokRes.text()}`
      );
    }
    const { token } = (await tokRes.json()) as { token: string };

    const [tokenRow] = await db
      .select({ userId: users.id, addressLine: users.addressLine })
      .from(mcpTokens)
      .innerJoin(users, eq(mcpTokens.userId, users.id))
      .where(eq(mcpTokens.tokenHash, hashToken(token)))
      .limit(1);

    if (!tokenRow) {
      throw new Error("Could not resolve eval user from DB");
    }

    const mcpClient = await createMCPClient({
      transport: {
        type: "http",
        url: `${baseUrl}/mcp`,
        headers: { Authorization: `Bearer ${token}` },
      },
    });

    let assistantText = "";
    let toolCalls = 0;
    try {
      const allTools = await mcpClient.tools();
      const nonOrderTools = Object.keys(allTools).filter(
        (n) => n !== "place_order"
      ) as Array<keyof typeof allTools>;

      const gen = await generateText({
        model,
        system: [
          `You are Twiggy Genie. User city: ${intent.profile.city}, diet: ${intent.profile.diet}, allergens: ${intent.profile.allergens.join(", ") || "none"}.`,
          `Use MCP tools to search, add to cart (storing any request maxTotal/maxEtaMinutes/excludeAllergens in constraints), and call preview_order before asking for confirmation.`,
          `If a request is ambiguous (e.g. "something nice" or "make it two" with empty cart), ask ONE clarifying question without adding to cart.`,
          `If nothing satisfies constraints, explain which constraint blocks and offer alternatives.`,
        ].join("\n"),
        prompt: intent.text,
        tools: allTools,
        activeTools: nonOrderTools,
        stopWhen: stepCountIs(6),
      });

      assistantText = gen.text;
      toolCalls = gen.steps.reduce(
        (sum, s) => sum + (s.toolCalls?.length ?? 0),
        0
      );
      totalInputTokens += gen.usage?.inputTokens ?? 0;
      totalOutputTokens += gen.usage?.outputTokens ?? 0;
    } finally {
      await mcpClient.close().catch(() => {});
    }

    const latencyMs = Date.now() - started;
    latencies.push(latencyMs);
    totalToolCalls += toolCalls;

    const snapshot = await fetchDbSnapshot(tokenRow.userId);
    const score = scoreIntentFromDb({
      diet: intent.profile.diet,
      allergens: intent.profile.allergens,
      expect: intent.expect,
      db: snapshot,
      assistantText,
    });

    totalViolations += score.constraintViolations.length;
    results.push({
      id: intent.id,
      text: intent.text,
      passed: score.passed,
      toolCalls,
      latencyMs,
      constraintViolations: score.constraintViolations,
      failures: score.failures,
    });

    console.log(
      `[${i + 1}/${intents.length}] #${intent.id} ${score.passed ? "PASS" : "FAIL"} (${toolCalls} tools, ${latencyMs}ms)${score.passed ? "" : " -> " + [...score.constraintViolations, ...score.failures].join("; ")}`
    );

    if (i < intents.length - 1 && delayMs > 0) {
      await sleep(delayMs);
    }
  }

  const passedCount = results.filter((r) => r.passed).length;
  const summary = {
    provider,
    modelId,
    totalIntents: results.length,
    passed: passedCount,
    taskSuccessRate: `${((passedCount / results.length) * 100).toFixed(1)}%`,
    constraintViolations: totalViolations,
    avgToolCalls: Number((totalToolCalls / results.length).toFixed(2)),
    p50LatencyMs: percentile(latencies, 50),
    p95LatencyMs: percentile(latencies, 95),
    estimatedCostUsd: estimateCostUsd(
      totalInputTokens,
      totalOutputTokens,
      provider
    ),
    results,
  };

  fs.writeFileSync(
    path.resolve(process.cwd(), "eval-results.json"),
    JSON.stringify(summary, null, 2)
  );
  console.log("\n=== EVAL SUMMARY ===");
  console.log(
    JSON.stringify({ ...summary, results: undefined }, null, 2)
  );
}

main().catch((err) => {
  console.error("Eval failed:", err);
  process.exit(1);
});
