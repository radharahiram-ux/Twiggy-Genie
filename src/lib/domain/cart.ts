import crypto from "node:crypto";
import { and, eq } from "drizzle-orm";
import {
  carts,
  cartItems,
  dishes,
  getDb,
  restaurants,
  type CartConstraints,
} from "@/db";
import type { SafeUser } from "@/lib/auth";
import { DomainError } from "./errors";
import { estimateEtaMinutes, isRestaurantOpenInIST } from "./geo";
import { assertDishSafe, mergeTightenConstraints } from "./safety";

export interface CartItemView {
  dishId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  vegType: string;
  jainFriendly: boolean;
  allergens: string[];
  prepMinutes: number;
  etaMinutes: number;
}

export interface CartView {
  cartId: string;
  restaurant: {
    id: string;
    name: string;
    city: string;
    cuisine: string;
    isOpenNow: boolean;
  } | null;
  items: CartItemView[];
  totalAmount: number;
  etaMinutes: number | null;
  constraints: CartConstraints;
}

export async function getOrCreateCart(userId: string) {
  const db = getDb();
  const [existing] = await db
    .select()
    .from(carts)
    .where(eq(carts.userId, userId))
    .limit(1);
  if (existing) return existing;

  const [created] = await db
    .insert(carts)
    .values({ userId, constraints: {} })
    .onConflictDoNothing({ target: carts.userId })
    .returning();

  if (created) return created;

  const [refetched] = await db
    .select()
    .from(carts)
    .where(eq(carts.userId, userId))
    .limit(1);
  return refetched;
}

export async function viewCart(
  user: SafeUser,
  now: Date = new Date()
): Promise<CartView> {
  const db = getDb();
  const cart = await getOrCreateCart(user.id);

  const rows = await db
    .select({
      item: cartItems,
      dish: dishes,
      restaurant: restaurants,
    })
    .from(cartItems)
    .innerJoin(dishes, eq(cartItems.dishId, dishes.id))
    .innerJoin(restaurants, eq(dishes.restaurantId, restaurants.id))
    .where(eq(cartItems.cartId, cart.id));

  if (rows.length === 0) {
    return {
      cartId: cart.id,
      restaurant: null,
      items: [],
      totalAmount: 0,
      etaMinutes: null,
      constraints: cart.constraints,
    };
  }

  const rest = rows[0].restaurant;
  const items: CartItemView[] = rows.map(({ item, dish }) => {
    const eta = estimateEtaMinutes(
      dish.prepMinutes,
      user.lat,
      user.lng,
      rest.lat,
      rest.lng
    );
    return {
      dishId: dish.id,
      name: dish.name,
      unitPrice: dish.price,
      quantity: item.quantity,
      lineTotal: dish.price * item.quantity,
      vegType: dish.vegType,
      jainFriendly: dish.jainFriendly,
      allergens: dish.allergens,
      prepMinutes: dish.prepMinutes,
      etaMinutes: eta.etaMinutes,
    };
  });

  const totalAmount = items.reduce((sum, i) => sum + i.lineTotal, 0);
  const etaMinutes = Math.max(...items.map((i) => i.etaMinutes));

  return {
    cartId: cart.id,
    restaurant: {
      id: rest.id,
      name: rest.name,
      city: rest.city,
      cuisine: rest.cuisine,
      isOpenNow: isRestaurantOpenInIST(rest.isOpen, rest.openHours, now),
    },
    items,
    totalAmount,
    etaMinutes,
    constraints: cart.constraints,
  };
}

export interface AddToCartInput {
  dishId: string;
  quantity: number;
  action?: "add" | "set" | "remove";
  replaceCart?: boolean;
  constraints?: CartConstraints;
}

export async function addToCart(
  user: SafeUser,
  input: AddToCartInput,
  now: Date = new Date()
): Promise<CartView> {
  if (!Number.isInteger(input.quantity) || input.quantity < 0) {
    throw new DomainError({
      code: "VALIDATION_ERROR",
      message: "Quantity must be a non-negative integer.",
      nextStep: "Pass quantity >= 0 (use 0 to remove an item).",
      httpStatus: 400,
    });
  }

  const db = getDb();
  const cart = await getOrCreateCart(user.id);
  const nextConstraints = mergeTightenConstraints(
    user.diet,
    user.allergens,
    cart.constraints,
    input.constraints
  );

  const action = input.quantity === 0 ? "remove" : (input.action ?? "add");

  if (action === "remove") {
    await db
      .delete(cartItems)
      .where(
        and(eq(cartItems.cartId, cart.id), eq(cartItems.dishId, input.dishId))
      );

    const remaining = await db
      .select({ id: cartItems.id })
      .from(cartItems)
      .where(eq(cartItems.cartId, cart.id));

    await db
      .update(carts)
      .set({
        restaurantId: remaining.length === 0 ? null : cart.restaurantId,
        constraints: nextConstraints,
        updatedAt: new Date(),
      })
      .where(eq(carts.id, cart.id));

    return viewCart(user, now);
  }

  const [dishRow] = await db
    .select({ dish: dishes, restaurant: restaurants })
    .from(dishes)
    .innerJoin(restaurants, eq(dishes.restaurantId, restaurants.id))
    .where(eq(dishes.id, input.dishId))
    .limit(1);

  if (!dishRow) {
    throw new DomainError({
      code: "NOT_FOUND",
      message: `Dish "${input.dishId}" was not found.`,
      nextStep: "Call search_restaurants or get_menu to pick a valid dishId.",
      httpStatus: 404,
    });
  }

  const { dish, restaurant } = dishRow;

  if (!isRestaurantOpenInIST(restaurant.isOpen, restaurant.openHours, now)) {
    throw new DomainError({
      code: "RESTAURANT_CLOSED",
      message: `${restaurant.name} (${restaurant.id}) is currently closed in IST (${restaurant.openHours}).`,
      nextStep: "Choose an open restaurant.",
      httpStatus: 422,
      details: { restaurantId: restaurant.id, openHours: restaurant.openHours },
    });
  }

  assertDishSafe(
    dish,
    nextConstraints.diet ?? user.diet,
    nextConstraints.excludeAllergens ?? user.allergens
  );

  const eta = estimateEtaMinutes(
    dish.prepMinutes,
    user.lat,
    user.lng,
    restaurant.lat,
    restaurant.lng
  );
  if (
    nextConstraints.maxEtaMinutes !== undefined &&
    eta.etaMinutes > nextConstraints.maxEtaMinutes
  ) {
    throw new DomainError({
      code: "CONSTRAINT_VIOLATION",
      message: `"${dish.name}" has ETA ${eta.etaMinutes} min, exceeding your ${nextConstraints.maxEtaMinutes} min limit.`,
      nextStep: "Pick a faster dish or closer restaurant.",
      httpStatus: 422,
      details: {
        etaMinutes: eta.etaMinutes,
        maxEtaMinutes: nextConstraints.maxEtaMinutes,
      },
    });
  }

  if (cart.restaurantId && cart.restaurantId !== restaurant.id) {
    if (!input.replaceCart) {
      throw new DomainError({
        code: "DIFFERENT_RESTAURANT",
        message: `Your cart already has items from restaurant ${cart.restaurantId}.`,
        nextStep:
          "Pass replaceCart: true to swap restaurants, or remove existing items first.",
        httpStatus: 409,
        details: {
          currentRestaurantId: cart.restaurantId,
          requestedRestaurantId: restaurant.id,
        },
      });
    }
    await db.delete(cartItems).where(eq(cartItems.cartId, cart.id));
  }

  const currentItems = await db
    .select({ item: cartItems, dish: dishes })
    .from(cartItems)
    .innerJoin(dishes, eq(cartItems.dishId, dishes.id))
    .where(eq(cartItems.cartId, cart.id));

  const existingItem = currentItems.find((r) => r.item.dishId === dish.id);
  const newQuantity =
    action === "set"
      ? input.quantity
      : (existingItem?.item.quantity ?? 0) + input.quantity;

  const otherTotal = currentItems
    .filter((r) => r.item.dishId !== dish.id)
    .reduce((sum, r) => sum + r.dish.price * r.item.quantity, 0);
  const projectedTotal = otherTotal + dish.price * newQuantity;

  if (
    nextConstraints.maxTotal !== undefined &&
    projectedTotal > nextConstraints.maxTotal
  ) {
    throw new DomainError({
      code: "CONSTRAINT_VIOLATION",
      message: `Projected cart total ₹${projectedTotal} exceeds your ₹${nextConstraints.maxTotal} budget limit.`,
      nextStep: "Reduce quantity or pick a lower-priced dish.",
      httpStatus: 422,
      details: {
        projectedTotal,
        maxTotal: nextConstraints.maxTotal,
      },
    });
  }

  if (existingItem) {
    await db
      .update(cartItems)
      .set({ quantity: newQuantity })
      .where(eq(cartItems.id, existingItem.item.id));
  } else {
    await db.insert(cartItems).values({
      cartId: cart.id,
      dishId: dish.id,
      quantity: newQuantity,
    });
  }

  await db
    .update(carts)
    .set({
      restaurantId: restaurant.id,
      constraints: nextConstraints,
      updatedAt: new Date(),
    })
    .where(eq(carts.id, cart.id));

  return viewCart(user, now);
}

export async function clearCart(user: SafeUser): Promise<CartView> {
  const db = getDb();
  const cart = await getOrCreateCart(user.id);
  await db.delete(cartItems).where(eq(cartItems.cartId, cart.id));
  await db
    .update(carts)
    .set({ restaurantId: null, constraints: {}, updatedAt: new Date() })
    .where(eq(carts.id, cart.id));
  return viewCart(user);
}

export function computeCartHash(params: {
  userId: string;
  restaurantId: string;
  items: Array<{ dishId: string; quantity: number; unitPrice: number }>;
  totalAmount: number;
  constraints: CartConstraints;
}): string {
  const canonical = {
    userId: params.userId,
    restaurantId: params.restaurantId,
    totalAmount: params.totalAmount,
    constraints: {
      diet: params.constraints.diet ?? null,
      maxTotal: params.constraints.maxTotal ?? null,
      maxEtaMinutes: params.constraints.maxEtaMinutes ?? null,
      excludeAllergens: [...(params.constraints.excludeAllergens ?? [])].sort(),
    },
    items: [...params.items]
      .sort((a, b) => a.dishId.localeCompare(b.dishId))
      .map((i) => ({
        dishId: i.dishId,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      })),
  };
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(canonical))
    .digest("hex");
}
