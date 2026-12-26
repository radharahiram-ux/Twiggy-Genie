import { describe, it, expect, vi, beforeEach } from "vitest";
import type { SafeUser } from "@/lib/auth";

const mockUser: SafeUser = {
  id: "mcp-user-1",
  email: "mcp@example.com",
  name: "MCP User",
  diet: "veg",
  allergens: ["peanut"],
  city: "Bengaluru",
  addressLine: "Indiranagar, Bengaluru",
  lat: 12.96801,
  lng: 77.5871,
  defaultBudget: 500,
  isEvalUser: false,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe("Phase 3 Stateless MCP Server (/mcp)", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("returns 401 when Authorization Bearer token is missing or invalid", async () => {
    vi.doMock("@/lib/auth", () => ({
      getUserFromBearerHeader: vi.fn(async () => null),
    }));
    const { POST } = await import("@/app/mcp/route");

    const res = await POST(
      new Request("http://localhost/mcp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json, text/event-stream",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "tools/list",
        }),
      })
    );
    expect(res.status).toBe(401);
  });

  it("exposes exactly the 8 required MCP tools over stateless Streamable HTTP", async () => {
    vi.doMock("@/lib/auth", () => ({
      getUserFromBearerHeader: vi.fn(async (hdr: string | null) =>
        hdr === "Bearer valid-tok" ? mockUser : null
      ),
    }));

    const { POST } = await import("@/app/mcp/route");

    const res = await POST(
      new Request("http://localhost/mcp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json, text/event-stream",
          Authorization: "Bearer valid-tok",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "tools/list",
        }),
      })
    );

    expect(res.status).toBe(200);
    const json = await res.json();
    const names = (json.result?.tools ?? []).map(
      (t: { name: string }) => t.name
    );
    expect(names).toEqual([
      "search_restaurants",
      "get_menu",
      "add_to_cart",
      "view_cart",
      "preview_order",
      "place_order",
      "track_order",
      "cancel_order",
    ]);
  });

  it("returns structured { code, message, nextStep } error on domain failure", async () => {
    vi.doMock("@/lib/auth", () => ({
      getUserFromBearerHeader: vi.fn(async () => mockUser),
    }));
    vi.doMock("@/lib/domain", async () => {
      const actual = await vi.importActual<typeof import("@/lib/domain")>(
        "@/lib/domain"
      );
      return {
        ...actual,
        previewOrder: vi.fn(async () => {
          throw new actual.DomainError({
            code: "EMPTY_CART",
            message: "Your cart is empty.",
            nextStep: "Add at least one dish with add_to_cart before previewing.",
            httpStatus: 400,
          });
        }),
      };
    });

    const { POST } = await import("@/app/mcp/route");
    const res = await POST(
      new Request("http://localhost/mcp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json, text/event-stream",
          Authorization: "Bearer valid-tok",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 2,
          method: "tools/call",
          params: { name: "preview_order", arguments: {} },
        }),
      })
    );

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.result?.isError).toBe(true);
    const errPayload = JSON.parse(json.result.content[0].text);
    expect(errPayload.code).toBe("EMPTY_CART");
    expect(errPayload.nextStep).toContain("add_to_cart");
  });
});
