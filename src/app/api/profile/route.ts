import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, users } from "@/db";
import { getSessionUser, toSafeUser } from "@/lib/auth";
import { CITY_DEFAULTS, CitySchema, DietSchema } from "@/lib/constants";

const UpdateProfileSchema = z.object({
  name: z.string().min(1).max(80).trim().optional(),
  diet: DietSchema.optional(),
  allergens: z.array(z.string().trim().min(1)).optional(),
  city: CitySchema.optional(),
  addressLine: z.string().min(2).max(200).trim().optional(),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
  defaultBudget: z.number().int().positive().nullable().optional(),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ user });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = UpdateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid profile update", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const nextCity = parsed.data.city ?? (user.city as keyof typeof CITY_DEFAULTS);
    const cityChanged = parsed.data.city && parsed.data.city !== user.city;
    const cityDef = CITY_DEFAULTS[nextCity];

    const db = getDb();
    const [updated] = await db
      .update(users)
      .set({
        name: parsed.data.name ?? user.name,
        diet: parsed.data.diet ?? user.diet,
        allergens: parsed.data.allergens
          ? parsed.data.allergens.map((a) => a.toLowerCase())
          : user.allergens,
        city: nextCity,
        addressLine:
          parsed.data.addressLine ??
          (cityChanged ? cityDef.addressLine : user.addressLine),
        lat:
          parsed.data.lat ?? (cityChanged ? cityDef.lat : user.lat),
        lng:
          parsed.data.lng ?? (cityChanged ? cityDef.lng : user.lng),
        defaultBudget:
          parsed.data.defaultBudget !== undefined
            ? parsed.data.defaultBudget
            : user.defaultBudget,
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id))
      .returning();

    return NextResponse.json({ user: toSafeUser(updated) });
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
