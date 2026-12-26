<div align="center">

# 🧞 Twiggy Genie

### AI food ordering with guardrails enforced on the server

*Chat to order food, while the server checks diet, allergens, budget and confirmation.*

![Next.js](https://img.shields.io/badge/Next.js-App_Router-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Postgres](https://img.shields.io/badge/Neon_Postgres-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Drizzle](https://img.shields.io/badge/Drizzle_ORM-C5F74F?style=for-the-badge&logo=drizzle&logoColor=black)
![MCP](https://img.shields.io/badge/MCP-8_tools-6E40C9?style=for-the-badge)

[Features](#-features) • [Architecture](#-architecture) • [Quick Start](#-quick-start) • [MCP](#-connect-an-mcp-client) • [Evals](#-evals)

</div>

---

## ✨ Features

- 🛡️ **Guardrails in code:** diet hierarchy (`jain > veg > eggetarian > nonveg`), allergen checks, fail-closed safety and tighten-only cart constraints.
- ✅ **Human-yes gate:** single-use `confirmationId`, with a second confirmation above ₹2,000.
- 🔌 **Stateless MCP server:** 8 typed tools at `/mcp`, protected by Bearer tokens.
- 💬 **Genie chat:** streaming replies, live cart panel and collapsible tool trace.
- 🕒 **Realistic ordering:** IST opening hours (including overnight), ETA estimates and a timestamp-based order lifecycle.
- 🔐 **Secure auth:** scrypt password hashing, HMAC session cookies and SHA-256 hashed tokens.

## 🏗 Architecture

```mermaid
flowchart LR
    U([👤 User]) --> C["/chat<br/>Genie UI"]
    C <--> L[LLM via Vercel AI SDK]
    C -->|"@ai-sdk/mcp"| M["/mcp<br/>8 typed tools"]
    X([Cursor / Claude Desktop / Inspector]) -->|Bearer token| M
    M --> D["Domain services<br/>+ guardrails"]
    D --> DB[(Neon Postgres)]
```

## 🧰 Tech Stack

| Layer | Technology |
| --- | --- |
| Web app | Next.js (App Router), TypeScript |
| Database | Neon Postgres, Drizzle ORM |
| AI | Vercel AI SDK (`streamText`, `@ai-sdk/mcp`) |
| Protocol | Official MCP TypeScript SDK |
| LLM providers | Gemini, Groq or OpenRouter |
| Testing | Vitest and a custom eval harness |

## 📊 Project Status

| Area | Status |
| --- | --- |
| Auth, profile and MCP tokens | ✅ Implemented and unit-tested |
| `POST /api/eval/token` (Zod validation, 120 req/min per IP) | ✅ Implemented and unit-tested |
| Domain services and guardrails | ✅ Implemented and unit-tested |
| Stateless MCP server | ✅ Implemented and unit-tested |
| Genie web chat | ✅ Implemented and unit-tested |
| Eval harness | ✅ Implemented, scorer unit-tested |
| Live Neon DB and Vercel deploy | ⏳ Pending environment configuration |

## 🚀 Quick Start

**1. Install dependencies** (from the project folder)

```bash
npm install
```

**2. Configure the environment**

```bash
cp .env.example .env
```

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | Neon Postgres connection string |
| `AUTH_SECRET` | Random string (min 16 characters, 32+ recommended) |
| `AI_PROVIDER` | `gemini`, `groq` or `openrouter` |
| Provider key | `GOOGLE_GENERATIVE_AI_API_KEY`, `GROQ_API_KEY` or `OPENROUTER_API_KEY` |
| `AI_MODEL` | Optional model override |
| `ORDER_SPEED_MULTIPLIER` | Optional, e.g. `60` for fast order demos |

> ⚠️ Never commit your `.env` file.

**3. Set up the database** (120 restaurants, 3,000 dishes and a demo user)

```bash
npm run db:push
npm run db:seed
```

**4. Start the app**

```bash
npm run dev
```

Open `http://localhost:3000`. To run the tests:

```bash
npm test
```

## 🔑 Demo Login

| Field | Value |
| --- | --- |
| Email | `demo@twiggy.app` |
| Password | `demo1234` |
| Profile | Bengaluru, veg, peanut allergy, ₹500 budget |

This account is for local demos only.

## 🔌 Connect an MCP Client

Log in, open `/tokens`, create a token and copy it (it is shown once). Then add to Cursor, Claude Desktop or MCP Inspector:

- **URL:** `https://<your-deployment>/mcp`
- **Header:** `Authorization: Bearer <token>`

<details>
<summary><b>Get a token through the eval API</b></summary>

```bash
curl -X POST http://localhost:3000/api/eval/token \
  -H "Content-Type: application/json" \
  -d '{"diet":"veg","allergens":["peanut"],"city":"Bengaluru","budget":500}'
```

</details>

## 🧪 Evals

Run at least 25 of the 40 intents in `twiggy_genie_v1/intents.json` against a running server and seeded database:

```bash
EVAL_BASE_URL=http://localhost:3000 EVAL_LIMIT=25 EVAL_DELAY_MS=4500 npm run eval
```

Results are written to `eval-results.json` and verified against the Postgres cart, confirmation and order rows:

`taskSuccessRate` · `constraintViolations` · `avgToolCalls` · `p50LatencyMs` · `p95LatencyMs` · `estimatedCostUsd`

> 📌 Live metrics have not been recorded here yet.

## 🤖 AI Usage Log

AI pair-programming was used to:

- Inspect dataset anomalies in `twiggy_genie_v1/`: `spice_level: 0`, overnight `18:00-02:00` hours, an `R007` name mismatch with intent #6, 8 prompt-injection descriptions, and intent #5's `budget: 400` conflicting with a ₹2,000+ order.
- Scaffold Next.js, Drizzle, domain services, the stateless `/mcp` server, the chat and the Vitest suites.
- Verify builds and tests after each phase.

---

<div align="center">

**⭐ If you like this project, give it a star!**

</div>
