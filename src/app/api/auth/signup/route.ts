import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, users } from "@/db";
import { CITY_DEFAULTS, CitySchema, DietSchema } from "@/lib/constants";
import { hashPassword } from "@/lib/crypto";
import { setSessionCookie, toSafeUser } from "@/lib/auth";

const SignupSchema = z.object({
  email: z.string().email().toLowerCase().trim(),
  name: z.string().min(1).max(80).trim(),
  password: z.string().min(6).max(128),
  diet: DietSchema.default("veg"),
  allergens: z.array(z.string().trim().min(1)).default([]),
  city: CitySchema.default("Bengaluru"),
  addressLine: z.string().min(2).max(200).optional(),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
  defaultBudget: z.number().int().positive().nullable().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = SignupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid signup input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const db = getDb();
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, parsed.data.email))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const cityDef = CITY_DEFAULTS[parsed.data.city];
    const [created] = await db
      .insert(users)
      .values({
        email: parsed.data.email,
        name: parsed.data.name,
        passwordHash: hashPassword(parsed.data.password),
        diet: parsed.data.diet,
        allergens: parsed.data.allergens.map((a) => a.toLowerCase()),
        city: parsed.data.city,
        addressLine: parsed.data.addressLine ?? cityDef.addressLine,
        lat: parsed.data.lat ?? cityDef.lat,
        lng: parsed.data.lng ?? cityDef.lng,
        defaultBudget: parsed.data.defaultBudget ?? null,
      })
      .returning();

    await setSessionCookie(created.id);
    return NextResponse.json({ user: toSafeUser(created) }, { status: 201 });
  } catch (err) {
    console.error("Signup error:", err);
    return NextResponse.json(
      { error: "Failed to create account" },
      { status: 500 }
    );
  }
}
