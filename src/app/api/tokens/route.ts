import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, mcpTokens } from "@/db";
import { getSessionUser } from "@/lib/auth";
import { generateRandomToken, hashToken } from "@/lib/crypto";

const CreateTokenSchema = z.object({
  name: z.string().min(1).max(60).trim().default("Personal MCP Client"),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const rows = await db
    .select({
      id: mcpTokens.id,
      name: mcpTokens.name,
      tokenPrefix: mcpTokens.tokenPrefix,
      lastUsedAt: mcpTokens.lastUsedAt,
      revokedAt: mcpTokens.revokedAt,
      createdAt: mcpTokens.createdAt,
    })
    .from(mcpTokens)
    .where(eq(mcpTokens.userId, user.id))
    .orderBy(desc(mcpTokens.createdAt));

  return NextResponse.json({ tokens: rows });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const parsed = CreateTokenSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid token request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const rawToken = generateRandomToken("tg_mcp");
    const db = getDb();
    const [created] = await db
      .insert(mcpTokens)
      .values({
        userId: user.id,
        name: parsed.data.name,
        tokenHash: hashToken(rawToken),
        tokenPrefix: rawToken.slice(0, 14),
      })
      .returning({
        id: mcpTokens.id,
        name: mcpTokens.name,
        tokenPrefix: mcpTokens.tokenPrefix,
        createdAt: mcpTokens.createdAt,
      });

    // Raw token is returned only once on creation.
    return NextResponse.json({ token: rawToken, record: created }, { status: 201 });
  } catch (err) {
    console.error("Create MCP token error:", err);
    return NextResponse.json(
      { error: "Failed to create token" },
      { status: 500 }
    );
  }
}
