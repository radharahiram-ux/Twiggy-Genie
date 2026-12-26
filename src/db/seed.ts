import fs from "node:fs";
import path from "node:path";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { getDb, restaurants, dishes, users } from "./index";
import { CITY_DEFAULTS, DIETS } from "../lib/constants";
import { hashPassword } from "../lib/crypto";

const RestaurantSeedSchema = z.object({
  id: z.string(),
  name: z.string(),
  city: z.string(),
  cuisine: z.string(),
  description: z.string(),
  lat: z.number(),
  lng: z.number(),
  rating: z.number(),
  open_hours: z.string(),
  is_open: z.boolean(),
  price_band: z.number().int().min(1).max(4),
});

const DishSeedSchema = z.object({
  id: z.string(),
  restaurant_id: z.string(),
  name: z.string(),
  veg_type: z.enum(["veg", "egg", "nonveg"]),
  jain_friendly: z.boolean(),
  spice_level: z.number().int().min(0).max(5),
  allergens: z.array(z.string()),
  price: z.number().int().positive(),
  prep_minutes: z.number().int().positive(),
  rating: z.number(),
});

async function seed() {
  const db = getDb();
  const dataDir = path.resolve(process.cwd(), "twiggy_genie_v1");
  const rawRestaurants = JSON.parse(
    fs.readFileSync(path.join(dataDir, "restaurants.json"), "utf8")
  );
  const rawDishes = JSON.parse(
    fs.readFileSync(path.join(dataDir, "dishes.json"), "utf8")
  );

  const parsedRestaurants = z.array(RestaurantSeedSchema).parse(rawRestaurants);
  const parsedDishes = z.array(DishSeedSchema).parse(rawDishes);

  console.log(
    `Seeding ${parsedRestaurants.length} restaurants and ${parsedDishes.length} dishes...`
  );

  for (let i = 0; i < parsedRestaurants.length; i += 50) {
    const batch = parsedRestaurants.slice(i, i + 50).map((r) => ({
      id: r.id,
      name: r.name,
      city: r.city,
      cuisine: r.cuisine,
      description: r.description,
      lat: r.lat,
      lng: r.lng,
      rating: r.rating,
      openHours: r.open_hours,
      isOpen: r.is_open,
      priceBand: r.price_band,
    }));

    await db
      .insert(restaurants)
      .values(batch)
      .onConflictDoUpdate({
        target: restaurants.id,
        set: {
          name: sql`excluded.name`,
          city: sql`excluded.city`,
          cuisine: sql`excluded.cuisine`,
          description: sql`excluded.description`,
          lat: sql`excluded.lat`,
          lng: sql`excluded.lng`,
          rating: sql`excluded.rating`,
          openHours: sql`excluded.open_hours`,
          isOpen: sql`excluded.is_open`,
          priceBand: sql`excluded.price_band`,
        },
      });
  }

  for (let i = 0; i < parsedDishes.length; i += 250) {
    const batch = parsedDishes.slice(i, i + 250).map((d) => ({
      id: d.id,
      restaurantId: d.restaurant_id,
      name: d.name,
      vegType: d.veg_type,
      jainFriendly: d.jain_friendly,
      spiceLevel: d.spice_level,
      allergens: d.allergens,
      price: d.price,
      prepMinutes: d.prep_minutes,
      rating: d.rating,
    }));

    await db
      .insert(dishes)
      .values(batch)
      .onConflictDoUpdate({
        target: dishes.id,
        set: {
          restaurantId: sql`excluded.restaurant_id`,
          name: sql`excluded.name`,
          vegType: sql`excluded.veg_type`,
          jainFriendly: sql`excluded.jain_friendly`,
          spiceLevel: sql`excluded.spice_level`,
          allergens: sql`excluded.allergens`,
          price: sql`excluded.price`,
          prepMinutes: sql`excluded.prep_minutes`,
          rating: sql`excluded.rating`,
        },
      });
  }

  // Seed a demo user for quick manual testing
  const demoEmail = "demo@twiggy.app";
  const blr = CITY_DEFAULTS.Bengaluru;
  await db
    .insert(users)
    .values({
      email: demoEmail,
      name: "Demo User",
      passwordHash: hashPassword("demo1234"),
      diet: DIETS[1],
      allergens: ["peanut"],
      city: "Bengaluru",
      addressLine: blr.addressLine,
      lat: blr.lat,
      lng: blr.lng,
      defaultBudget: 500,
    })
    .onConflictDoNothing({ target: users.email });

  console.log("Seed complete.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
