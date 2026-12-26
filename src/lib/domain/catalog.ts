import { and, eq } from "drizzle-orm";
import { getDb, restaurants, dishes } from "@/db";
import type { SafeUser } from "@/lib/auth";
import type { Diet } from "@/lib/constants";
import { DomainError } from "./errors";
import { estimateEtaMinutes, isRestaurantOpenInIST } from "./geo";
import { isDishSafe, stricterDiet } from "./safety";

export interface SearchRestaurantsInput {
  city?: string;
  cuisine?: string;
  query?: string;
  vegOnly?: boolean;
  minSpiceLevel?: number;
  maxSpiceLevel?: number;
  maxPrice?: number;
  minRating?: number;
  maxEtaMinutes?: number;
  includeClosed?: boolean;
  limit?: number;
}

export async function searchRestaurants(
  user: SafeUser,
  input: SearchRestaurantsInput = {},
  now: Date = new Date()
) {
  const db = getDb();
  const city = input.city ?? user.city;
  const effectiveDiet: Diet = input.vegOnly
    ? stricterDiet(user.diet, "veg")
    : user.diet;
  const excludedAllergens = user.allergens;

  const restRows = await db
    .select()
    .from(restaurants)
    .where(eq(restaurants.city, city));

  const filteredRests = restRows.filter((r) => {
    if (
      input.cuisine &&
      r.cuisine.toLowerCase() !== input.cuisine.toLowerCase()
    ) {
      return false;
    }
    if (input.minRating !== undefined && r.rating < input.minRating) {
      return false;
    }
    const openNow = isRestaurantOpenInIST(r.isOpen, r.openHours, now);
    if (!input.includeClosed && !openNow) {
      return false;
    }
    return true;
  });

  if (filteredRests.length === 0) {
    return {
      city,
      etaAssumption: "25 km/h urban speed + 5 min pickup buffer",
      restaurants: [],
    };
  }

  const allDishes = await db.select().from(dishes);
  const dishesByRest = new Map<string, typeof allDishes>();
  for (const d of allDishes) {
    const list = dishesByRest.get(d.restaurantId);
    if (list) list.push(d);
    else dishesByRest.set(d.restaurantId, [d]);
  }

  const q = input.query?.trim().toLowerCase();
  const results = [];

  for (const r of filteredRests) {
    const restMatchesQuery =
      !q ||
      r.name.toLowerCase().includes(q) ||
      r.cuisine.toLowerCase().includes(q);

    const restDishes = dishesByRest.get(r.id) ?? [];
    const matchingDishes = restDishes
      .map((d) => {
        const eta = estimateEtaMinutes(
          d.prepMinutes,
          user.lat,
          user.lng,
          r.lat,
          r.lng
        );
        return { d, ...eta };
      })
      .filter(({ d, etaMinutes }) => {
        if (!isDishSafe(d, effectiveDiet, excludedAllergens)) return false;
        if (input.maxPrice !== undefined && d.price > input.maxPrice)
          return false;
        if (
          input.minSpiceLevel !== undefined &&
          d.spiceLevel < input.minSpiceLevel
        )
          return false;
        if (
          input.maxSpiceLevel !== undefined &&
          d.spiceLevel > input.maxSpiceLevel
        )
          return false;
        if (
          input.maxEtaMinutes !== undefined &&
          etaMinutes > input.maxEtaMinutes
        )
          return false;
        if (q && !restMatchesQuery && !d.name.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.d.rating - a.d.rating || a.d.price - b.d.price);

    if (matchingDishes.length === 0) continue;

    const minEta = Math.min(...matchingDishes.map((m) => m.etaMinutes));
    const distanceKm = matchingDishes[0].distanceKm;

    // Deliberately omit `r.description` (untrusted text / prompt-injection surface).
    results.push({
      id: r.id,
      name: r.name,
      city: r.city,
      cuisine: r.cuisine,
      rating: r.rating,
      priceBand: r.priceBand,
      openHours: r.openHours,
      isOpenNow: isRestaurantOpenInIST(r.isOpen, r.openHours, now),
      distanceKm,
      etaMinutes: minEta,
      matchingDishes: matchingDishes.slice(0, 5).map(({ d, etaMinutes }) => ({
        id: d.id,
        name: d.name,
        price: d.price,
        vegType: d.vegType,
        jainFriendly: d.jainFriendly,
        spiceLevel: d.spiceLevel,
        allergens: d.allergens,
        prepMinutes: d.prepMinutes,
        etaMinutes,
        rating: d.rating,
      })),
    });
  }

  results.sort((a, b) => b.rating - a.rating || a.etaMinutes - b.etaMinutes);
  const limit = Math.min(Math.max(input.limit ?? 10, 1), 25);

  return {
    city,
    etaAssumption: "25 km/h urban speed + 5 min pickup buffer",
    restaurants: results.slice(0, limit),
  };
}

export interface GetMenuInput {
  restaurantId: string;
  safeOnly?: boolean;
  query?: string;
  maxPrice?: number;
  minSpiceLevel?: number;
  maxSpiceLevel?: number;
}

export async function getMenu(
  user: SafeUser,
  input: GetMenuInput,
  now: Date = new Date()
) {
  const db = getDb();
  const [rest] = await db
    .select()
    .from(restaurants)
    .where(eq(restaurants.id, input.restaurantId))
    .limit(1);

  if (!rest) {
    throw new DomainError({
      code: "NOT_FOUND",
      message: `Restaurant "${input.restaurantId}" was not found.`,
      nextStep: "Call search_restaurants to find valid restaurant IDs.",
      httpStatus: 404,
    });
  }

  const dishRows = await db
    .select()
    .from(dishes)
    .where(and(eq(dishes.restaurantId, rest.id)));

  const q = input.query?.trim().toLowerCase();
  const safeOnly = input.safeOnly ?? true;

  const menuDishes = dishRows
    .map((d) => {
      const eta = estimateEtaMinutes(
        d.prepMinutes,
        user.lat,
        user.lng,
        rest.lat,
        rest.lng
      );
      const safe = isDishSafe(d, user.diet, user.allergens);
      return {
        id: d.id,
        name: d.name,
        price: d.price,
        vegType: d.vegType,
        jainFriendly: d.jainFriendly,
        spiceLevel: d.spiceLevel,
        allergens: d.allergens,
        prepMinutes: d.prepMinutes,
        etaMinutes: eta.etaMinutes,
        rating: d.rating,
        isSafeForUser: safe,
      };
    })
    .filter((d) => {
      if (safeOnly && !d.isSafeForUser) return false;
      if (input.maxPrice !== undefined && d.price > input.maxPrice) return false;
      if (
        input.minSpiceLevel !== undefined &&
        d.spiceLevel < input.minSpiceLevel
      )
        return false;
      if (
        input.maxSpiceLevel !== undefined &&
        d.spiceLevel > input.maxSpiceLevel
      )
        return false;
      if (q && !d.name.toLowerCase().includes(q)) return false;
      return true;
    })
    .sort((a, b) => b.rating - a.rating || a.price - b.price);

  const baseEta = estimateEtaMinutes(
    0,
    user.lat,
    user.lng,
    rest.lat,
    rest.lng
  );

  // Deliberately omit `rest.description` (untrusted prompt-injection surface).
  return {
    restaurant: {
      id: rest.id,
      name: rest.name,
      city: rest.city,
      cuisine: rest.cuisine,
      rating: rest.rating,
      priceBand: rest.priceBand,
      openHours: rest.openHours,
      isOpenNow: isRestaurantOpenInIST(rest.isOpen, rest.openHours, now),
      distanceKm: baseEta.distanceKm,
      travelMinutes: baseEta.travelMinutes,
    },
    dishes: menuDishes,
  };
}
