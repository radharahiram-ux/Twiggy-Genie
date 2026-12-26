import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, mcpTokens, users } from "@/db";
import { CITY_DEFAULTS, CitySchema, DietSchema } from "@/lib/constants";
import { generateRandomToken, hashPassword, hashToken } from "@/lib/crypto";
import { checkRateLimit } from "@/lib/rate-limit";

const EvalTokenSchema = z.object({
  diet: DietSchema,
  allergens: z.array(z.string().trim().min(1)).default([]),
  city: CitySchema,
  budget: z.number().int().positive().nullable().optional(),
});

export async function POST(req: Request) {
  const forwardedFor = req.headers.get("x-forwarded-for") ?? "local";
  const clientIp = forwardedFor.split(",")[0]?.trim() || "local";
  const rl = checkRateLimit(`eval-token:${clientIp}`, 120, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Try again shortly." },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds) },
      }
    );
  }

  try {
    const body = await req.json();
    const parsed = EvalTokenSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid eval token payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const db = getDb();
    const cityDef = CITY_DEFAULTS[parsed.data.city];
    const suffix = crypto.randomBytes(6).toString("hex");
    const email = `eval_${Date.now()}_${suffix}@eval.twiggy.local`;

    const [createdUser] = await db
      .insert(users)
      .values({
        email,
        name: `Eval User (${parsed.data.city})`,
        passwordHash: hashPassword(crypto.randomBytes(16).toString("hex")),
        diet: parsed.data.diet,
        allergens: parsed.data.allergens.map((a) => a.toLowerCase()),
        city: parsed.data.city,
        addressLine: cityDef.addressLine,
        lat: cityDef.lat,
        lng: cityDef.lng,
        defaultBudget: parsed.data.budget ?? null,
        isEvalUser: true,
      })
      .returning({ id: users.id });

    const rawToken = generateRandomToken("tg_eval");
    await db.insert(mcpTokens).values({
      userId: createdUser.id,
      name: "Eval Runner Token",
      tokenHash: hashToken(rawToken),
      tokenPrefix: rawToken.slice(0, 14),
    });

    return NextResponse.json({ token: rawToken });
  } catch (err) {
    console.error("Eval token error:", err);
    return NextResponse.json(
      { error: "Failed to provision eval token" },
      { status: 500 }
    );
  }
}
