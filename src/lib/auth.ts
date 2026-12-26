import { cookies } from "next/headers";
import { and, eq, isNull } from "drizzle-orm";
import { getDb, mcpTokens, users } from "@/db";
import { signSessionToken, verifySessionToken, hashToken } from "./crypto";

export const SESSION_COOKIE_NAME = "tg_session";

export type SafeUser = Omit<typeof users.$inferSelect, "passwordHash">;

export function toSafeUser(user: typeof users.$inferSelect): SafeUser {
  const { passwordHash: _, ...rest } = user;
  return rest;
}

export async function setSessionCookie(userId: string): Promise<void> {
  const token = signSessionToken(userId);
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE_NAME);
}

export async function getSessionUser(): Promise<SafeUser | null> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE_NAME)?.value;
  if (!raw) return null;

  const verified = verifySessionToken(raw);
  if (!verified) return null;

  const db = getDb();
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, verified.userId))
    .limit(1);

  return user ? toSafeUser(user) : null;
}

export async function getUserFromBearerHeader(
  authHeader: string | null
): Promise<SafeUser | null> {
  if (!authHeader) return null;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const rawToken = match[1]?.trim();
  if (!rawToken) return null;

  const tokenHash = hashToken(rawToken);
  const db = getDb();

  const [row] = await db
    .select({
      tokenId: mcpTokens.id,
      user: users,
    })
    .from(mcpTokens)
    .innerJoin(users, eq(mcpTokens.userId, users.id))
    .where(and(eq(mcpTokens.tokenHash, tokenHash), isNull(mcpTokens.revokedAt)))
    .limit(1);

  if (!row) return null;

  // Best-effort lastUsedAt update; never block auth on it.
  db.update(mcpTokens)
    .set({ lastUsedAt: new Date() })
    .where(eq(mcpTokens.id, row.tokenId))
    .catch(() => {});

  return toSafeUser(row.user);
}
