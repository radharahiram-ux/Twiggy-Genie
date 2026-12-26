# Twiggy Genie

A guardrail-enforced AI food ordering application built with Next.js (App Router, TypeScript), Drizzle ORM + Neon Postgres, the official MCP TypeScript SDK (`/mcp`), and the Vercel AI SDK (`@ai-sdk/mcp`, `streamText`).

## Features & Status

| Area | Status | Notes |
| --- | --- | --- |
| Auth, Profile & MCP Tokens | Implemented & unit-tested | Scrypt password hashing, HMAC session cookie, SHA-256 hashed Bearer tokens (`/tokens`) |
| `POST /api/eval/token` | Implemented & unit-tested | Exact contract, Zod validation, 120 req/min per-IP rate limit |
| Domain Service Layer & Guardrails | Implemented & unit-tested | Diet (`jain > veg > eggetarian > nonveg`), allergens, fail-closed safety, tighten-only cart constraints, IST open hours (incl. overnight `18:00-02:00`), ETA (`25 km/h + 5 min`), single-use `confirmationId`, `> ₹2,000` second confirm, timestamp-derived order lifecycle |
| Stateless MCP Server (`/mcp`) | Implemented & unit-tested | 8 typed tools over `WebStandardStreamableHTTPServerTransport`, `401` on missing/bad token |
| Genie Web Chat (`/chat`) | Implemented & unit-tested | Streams via `@ai-sdk/mcp` -> `/mcp`, server-enforced `activeTools` human-yes gate, live cart panel, collapsible tool trace |
| Eval Harness (`npm run eval`) | Implemented & scorer unit-tested | Runs `intents.json` end-to-end against `/api/eval/token` + `/mcp`, checks Postgres DB state |
| Live Neon DB + Vercel Deploy | Pending environment config | Requires `DATABASE_URL`, `AUTH_SECRET`, and an LLM provider API key |

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your values:
   ```bash
   cp .env.example .env
   ```
   Required variables:
   - `DATABASE_URL`: Neon Postgres connection string
   - `AUTH_SECRET`: Random string (min 16 chars; 32+ recommended)
   - `AI_PROVIDER`: `gemini` | `groq` | `openrouter`
   - Matching provider key: `GOOGLE_GENERATIVE_AI_API_KEY`, `GROQ_API_KEY`, or `OPENROUTER_API_KEY`
   - Optional: `AI_MODEL`, `ORDER_SPEED_MULTIPLIER` (set e.g. `60` for fast order lifecycle demos)

3. **Push schema & seed dataset (120 restaurants, 3,000 dishes, demo user)**
   ```bash
   npm run db:push
   npm run db:seed
   ```

4. **Run dev server & tests**
   ```bash
   npm run dev
   npm test
   ```

## Test Logins & Getting an MCP Token

- **Seeded Demo Account:** `demo@twiggy.app` / `demo1234` (Bengaluru, `veg`, allergen: `peanut`, default budget: `₹500`)
- **Web UI Token:** Log in, go to `/tokens`, create a token, and copy it once.
- **Eval Token API:**
  ```bash
  curl -X POST http://localhost:3000/api/eval/token \
    -H "Content-Type: application/json" \
    -d '{"diet":"veg","allergens":["peanut"],"city":"Bengaluru","budget":500}'
  ```
- **Connect an MCP Client (Cursor / Claude Desktop / MCP Inspector):**
  - URL: `https://<your-deployment>/mcp`
  - Header: `Authorization: Bearer <token>`

## Evals (`npm run eval`)

Run at least 25 of the 40 intents in `twiggy_genie_v1/intents.json` end-to-end against a running server and seeded DB:

```bash
EVAL_BASE_URL=http://localhost:3000 EVAL_LIMIT=25 EVAL_DELAY_MS=4500 npm run eval
```

Outputs `eval-results.json` with `taskSuccessRate`, `constraintViolations`, `avgToolCalls`, `p50LatencyMs`, `p95LatencyMs`, and `estimatedCostUsd`, verified from Postgres `cart_items`, `order_confirmations`, and `orders` rows.

*(Run `npm run eval` after configuring `.env` and seeding Neon to record live metrics here.)*

## AI Usage Log

- Used AI pair-programming to inspect `twiggy_genie_v1/` dataset anomalies (`spice_level: 0`, overnight `18:00-02:00` hours, `R007` name mismatch vs intent #6, 8 prompt-injection descriptions, and intent #5's `budget: 400` vs ₹2,000+ conflict), scaffold Next.js + Drizzle + domain services + stateless `/mcp` + `@ai-sdk/mcp` chat + Vitest suites, and verify builds/tests after each phase.
