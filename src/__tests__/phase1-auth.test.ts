import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  generateRandomToken,
  hashPassword,
  hashToken,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "@/lib/crypto";
import { checkRateLimit } from "@/lib/rate-limit";

describe("Phase 1 crypto & auth primitives", () => {
  it("hashes and verifies passwords with scrypt", () => {
    const hash = hashPassword("s3cr3tPass!");
    expect(hash).toContain(":");
    expect(verifyPassword("s3cr3tPass!", hash)).toBe(true);
    expect(verifyPassword("wrong", hash)).toBe(false);
    expect(verifyPassword("s3cr3tPass!", "malformed")).toBe(false);
  });

  it("generates unique random bearer tokens and hashes them deterministically", () => {
    const t1 = generateRandomToken("tg_eval");
    const t2 = generateRandomToken("tg_eval");
    expect(t1).not.toBe(t2);
    expect(t1.startsWith("tg_eval_")).toBe(true);
    expect(hashToken(t1)).toHaveLength(64);
    expect(hashToken(t1)).toBe(hashToken(t1));
    expect(hashToken(t1)).not.toBe(hashToken(t2));
  });

  it("signs and verifies session tokens and rejects tampering", () => {
    const token = signSessionToken("user-123");
    expect(verifySessionToken(token)).toEqual({ userId: "user-123" });

    const [payload, sig] = token.split(".");
    expect(verifySessionToken(`${payload}.tampered`)).toBeNull();
    expect(verifySessionToken(`tampered.${sig}`)).toBeNull();
  });

  it("rate limits only after exceeding maxRequests in window", () => {
    const key = `test-rl-${Date.now()}`;
    for (let i = 0; i < 3; i++) {
      expect(checkRateLimit(key, 3, 60_000).allowed).toBe(true);
    }
    const blocked = checkRateLimit(key, 3, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });
});

describe("POST /api/eval/token validation", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("returns 400 for invalid diet or city", async () => {
    const { POST } = await import("@/app/api/eval/token/route");
    const req = new Request("http://localhost/api/eval/token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        diet: "vegan",
        allergens: [],
        city: "Atlantis",
        budget: 500,
      }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});
