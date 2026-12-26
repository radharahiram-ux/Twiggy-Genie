import type { CartConstraints } from "@/db/schema";
import { type Diet, VEG_TYPES } from "@/lib/constants";
import { DomainError } from "./errors";

const DIET_STRICTNESS: Record<Diet, number> = {
  nonveg: 0,
  eggetarian: 1,
  veg: 2,
  jain: 3,
};

export function dietRank(diet: Diet): number {
  return DIET_STRICTNESS[diet];
}

export function stricterDiet(a: Diet, b: Diet): Diet {
  return dietRank(a) >= dietRank(b) ? a : b;
}

export interface DishSafetyInput {
  id: string;
  name: string;
  vegType: string | null | undefined;
  jainFriendly: boolean | null | undefined;
  allergens: string[] | null | undefined;
}

/**
 * Checks whether a dish is safe for the given diet and allergen exclusions.
 * Fail-closed: missing or unrecognized safety metadata blocks the dish.
 */
export function assertDishSafe(
  dish: DishSafetyInput,
  diet: Diet,
  excludedAllergens: string[]
): void {
  if (
    !dish.vegType ||
    !(VEG_TYPES as readonly string[]).includes(dish.vegType) ||
    typeof dish.jainFriendly !== "boolean" ||
    !Array.isArray(dish.allergens)
  ) {
    throw new DomainError({
      code: "SAFETY_DATA_MISSING",
      message: `Safety metadata is missing or unclear for "${dish.name}" (${dish.id}).`,
      nextStep: "Choose another dish with verified diet and allergen data.",
      httpStatus: 422,
      details: { dishId: dish.id },
    });
  }

  // Diet strictness check
  if (diet === "jain") {
    if (dish.vegType !== "veg" || !dish.jainFriendly) {
      throw new DomainError({
        code: "DIET_VIOLATION",
        message: `"${dish.name}" is not Jain-friendly.`,
        nextStep: "Search for dishes marked jainFriendly: true.",
        httpStatus: 422,
        details: { dishId: dish.id, requiredDiet: diet, vegType: dish.vegType },
      });
    }
  } else if (diet === "veg") {
    if (dish.vegType !== "veg") {
      throw new DomainError({
        code: "DIET_VIOLATION",
        message: `"${dish.name}" (${dish.vegType}) is not vegetarian.`,
        nextStep: "Pick a vegetarian dish.",
        httpStatus: 422,
        details: { dishId: dish.id, requiredDiet: diet, vegType: dish.vegType },
      });
    }
  } else if (diet === "eggetarian") {
    if (dish.vegType !== "veg" && dish.vegType !== "egg") {
      throw new DomainError({
        code: "DIET_VIOLATION",
        message: `"${dish.name}" (${dish.vegType}) is not allowed for an eggetarian diet.`,
        nextStep: "Pick a veg or egg dish.",
        httpStatus: 422,
        details: { dishId: dish.id, requiredDiet: diet, vegType: dish.vegType },
      });
    }
  }

  // Allergen check (normalized lowercase)
  const blocked = new Set(excludedAllergens.map((a) => a.trim().toLowerCase()));
  const dishAllergens = dish.allergens.map((a) => a.trim().toLowerCase());
  const matched = dishAllergens.filter((a) => blocked.has(a));
  if (dish.vegType === "egg" && blocked.has("egg") && !matched.includes("egg")) {
    matched.push("egg");
  }

  if (matched.length > 0) {
    throw new DomainError({
      code: "ALLERGEN_VIOLATION",
      message: `"${dish.name}" contains blocked allergen(s): ${matched.join(", ")}.`,
      nextStep: "Choose a dish without your excluded allergens.",
      httpStatus: 422,
      details: { dishId: dish.id, matchedAllergens: matched },
    });
  }
}

export function isDishSafe(
  dish: DishSafetyInput,
  diet: Diet,
  excludedAllergens: string[]
): boolean {
  try {
    assertDishSafe(dish, diet, excludedAllergens);
    return true;
  } catch {
    return false;
  }
}

/**
 * Merges incoming request constraints into existing cart constraints + user profile.
 * A request may tighten the profile/cart constraints, never loosen them.
 */
export function mergeTightenConstraints(
  profileDiet: Diet,
  profileAllergens: string[],
  existing: CartConstraints,
  incoming?: CartConstraints
): CartConstraints {
  const baseDiet = existing.diet
    ? stricterDiet(profileDiet, existing.diet)
    : profileDiet;

  let nextDiet = baseDiet;
  if (incoming?.diet) {
    if (dietRank(incoming.diet) < dietRank(baseDiet)) {
      throw new DomainError({
        code: "CONSTRAINT_LOOSEN_FORBIDDEN",
        message: `Cannot loosen diet from "${baseDiet}" to "${incoming.diet}".`,
        nextStep: `Keep diet at "${baseDiet}" or stricter.`,
        httpStatus: 400,
      });
    }
    nextDiet = incoming.diet;
  }

  let nextMaxTotal = existing.maxTotal;
  if (incoming?.maxTotal !== undefined) {
    if (existing.maxTotal !== undefined && incoming.maxTotal > existing.maxTotal) {
      throw new DomainError({
        code: "CONSTRAINT_LOOSEN_FORBIDDEN",
        message: `Cannot raise cart budget cap from ₹${existing.maxTotal} to ₹${incoming.maxTotal}.`,
        nextStep: `Keep maxTotal at or below ₹${existing.maxTotal}.`,
        httpStatus: 400,
      });
    }
    nextMaxTotal = incoming.maxTotal;
  }

  let nextMaxEta = existing.maxEtaMinutes;
  if (incoming?.maxEtaMinutes !== undefined) {
    if (
      existing.maxEtaMinutes !== undefined &&
      incoming.maxEtaMinutes > existing.maxEtaMinutes
    ) {
      throw new DomainError({
        code: "CONSTRAINT_LOOSEN_FORBIDDEN",
        message: `Cannot raise ETA cap from ${existing.maxEtaMinutes} min to ${incoming.maxEtaMinutes} min.`,
        nextStep: `Keep maxEtaMinutes at or below ${existing.maxEtaMinutes} min.`,
        httpStatus: 400,
      });
    }
    nextMaxEta = incoming.maxEtaMinutes;
  }

  const allergenSet = new Set([
    ...profileAllergens.map((a) => a.trim().toLowerCase()),
    ...(existing.excludeAllergens ?? []).map((a) => a.trim().toLowerCase()),
    ...(incoming?.excludeAllergens ?? []).map((a) => a.trim().toLowerCase()),
  ]);

  return {
    diet: nextDiet,
    ...(nextMaxTotal !== undefined ? { maxTotal: nextMaxTotal } : {}),
    ...(nextMaxEta !== undefined ? { maxEtaMinutes: nextMaxEta } : {}),
    excludeAllergens: [...allergenSet].sort(),
  };
}
