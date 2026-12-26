import { NextResponse } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { getDb, mcpTokens } from "@/db";
import { getSessionUser } from "@/lib/auth";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const db = getDb();
  const [revoked] = await db
    .update(mcpTokens)
    .set({ revokedAt: new Date() })
    .where(
      and(
        eq(mcpTokens.id, id),
        eq(mcpTokens.userId, user.id),
        isNull(mcpTokens.revokedAt)
      )
    )
    .returning({ id: mcpTokens.id, revokedAt: mcpTokens.revokedAt });

  if (!revoked) {
    return NextResponse.json({ error: "Token not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true, revoked });
}
