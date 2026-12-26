# Twiggy Genie Architecture

## System Overview

```mermaid
flowchart LR
  User["User Browser"] --> UI["Next.js App Router (/chat, /profile, /tokens)"]
  UI --> ChatAPI["POST /api/chat (AI SDK streamText + Confirmation Gate)"]
  ChatAPI -->|"@ai-sdk/mcp (Bearer token)"| MCP["POST /mcp (Stateless Streamable HTTP)"]
  ExtMCP["External MCP Client (Claude Desktop / Cursor / Inspector)"] -->|"Bearer token"| MCP
  UI --> REST["REST API (/api/cart, /api/orders, /api/restaurants)"]
  MCP --> Domain["Domain Service Layer (src/lib/domain/*)"]
  REST --> Domain
  Domain --> DB[("Neon Postgres via Drizzle ORM")]
```

Every path—Genie chat, external MCP clients, and REST endpoints—converges on `src/lib/domain/`. No route or tool can bypass safety, budget, IST open-hours, or confirmation checks.

## Data Model (9 Tables)

- `users`: Profile (`diet`, `allergens`, `city`, `addressLine`, `lat`, `lng`, `defaultBudget`, `isEvalUser`) and scrypt `passwordHash`.
- `mcp_tokens`: SHA-256 `tokenHash`, `tokenPrefix`, `revokedAt`, `lastUsedAt`, scoped to `userId`.
- `restaurants`: Seeded `R001`–`R120` with `lat`/`lng`, `openHours`, `isOpen`, `priceBand`, `rating`.
- `dishes`: Seeded `D0001`–`D3000` with `vegType`, `jainFriendly`, `spiceLevel`, `allergens`, `price`, `prepMinutes`.
- `carts` & `cart_items`: One active cart per user, storing single-restaurant lock (`restaurantId`) and tighten-only `constraints` (`diet`, `maxTotal`, `maxEtaMinutes`, `excludeAllergens`).
- `order_confirmations`: Random `conf_*` ID bound to `userId`, `cartHash`, `totalAmount`, `requiresHighValueConfirm`, 10-minute `expiresAt`, and `consumedAt`.
- `orders` & `order_items`: Immutable order snapshot; status is derived on read from `(now - placedAt) * ORDER_SPEED_MULTIPLIER` vs `etaMinutes` (or `CANCELLED` if cancelled in `PLACED`/`ACCEPTED`).

## Guardrails & Security Boundaries

1. **Diet & Allergens (Fail-Closed):** Checked at `addToCart`, `previewOrder`, and `placeOrder`. Missing or malformed `vegType`, `jainFriendly`, or `allergens` blocks the item.
2. **Tighten-Only Request Constraints:** Per-request caps (`maxTotal`, `maxEtaMinutes`, `excludeAllergens`, `diet`) persist on `carts.constraints` and cannot be loosened. `profile.defaultBudget` is treated as a soft search preference so group orders (e.g. 10 paneer biryanis) can still reach the `> ₹2,000` confirmation gate.
3. **Human Confirmation Gate:**
   - In **Genie (`/api/chat`)**, `evaluateConfirmationGate` scans prior turns for an unconsumed `preview_order` and requires an explicit `"yes"` in the latest user message (and two separate `"yes"` turns when `totalAmount > ₹2,000`) before `prepareStep` includes `place_order` in `activeTools`.
   - **External MCP clients:** An external MCP client is responsible for showing its own user the preview returned by `preview_order` before calling `place_order` (and obtaining a second confirmation when `requiresHighValueConfirm: true`). The server still enforces `confirmationId` validity, cart hash integrity, 10-minute expiry, single-use atomic consumption, and `confirmHighValue: true`.
4. **Prompt Injection Defense:** `searchRestaurants` and `getMenu` omit `restaurant.description` (where prompt injections reside). Even if a model is fooled, server-side rules block unsafe dishes, address overrides, and unconfirmed orders.

## Key Trade-Offs

- **Stateless `/mcp` (`sessionIdGenerator: undefined`) vs stateful SSE:** Chosen for horizontal scalability across Vercel serverless cold starts.
- **Timestamp-derived order status vs background worker:** Avoids queues/cron on Vercel while supporting fast demos via `ORDER_SPEED_MULTIPLIER`.
- **In-memory rate limiter on `/api/eval/token`:** Zero external dependencies for warm serverless instances; can be swapped for Redis/Upstash if distributed strictness is needed.
