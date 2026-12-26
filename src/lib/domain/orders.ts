import crypto from "node:crypto";
import { and, desc, eq, isNull } from "drizzle-orm";
import {
  carts,
  cartItems,
  dishes,
  getDb,
  orderConfirmations,
  orderItems,
  orders,
  restaurants,
} from "@/db";
import type { SafeUser } from "@/lib/auth";
import {
  CONFIRMATION_TTL_MINUTES,
  HIGH_VALUE_THRESHOLD_INR,
} from "@/lib/constants";
import { computeCartHash, viewCart, type CartView } from "./cart";
import { DomainError } from "./errors";
import { deriveOrderStatus, isRestaurantOpenInIST } from "./geo";
import { assertDishSafe, mergeTightenConstraints } from "./safety";

function validateCartForCheckout(
  user: SafeUser,
  cartView: CartView,
  restRow: typeof restaurants.$inferSelect,
  now: Date
) {
  if (!cartView.restaurant || cartView.items.length === 0) {
    throw new DomainError({
      code: "EMPTY_CART",
      message: "Your cart is empty.",
      nextStep: "Add at least one dish with add_to_cart before previewing.",
      httpStatus: 400,
    });
  }

  if (!isRestaurantOpenInIST(restRow.isOpen, restRow.openHours, now)) {
    throw new DomainError({
      code: "RESTAURANT_CLOSED",
      message: `${restRow.name} (${restRow.id}) is closed right now in IST.`,
      nextStep: "Clear your cart and choose an open restaurant.",
      httpStatus: 422,
    });
  }

  const effective = mergeTightenConstraints(
    user.diet,
    user.allergens,
    cartView.constraints
  );

  for (const item of cartView.items) {
    assertDishSafe(
      {
        id: item.dishId,
        name: item.name,
        vegType: item.vegType,
        jainFriendly: item.jainFriendly,
        allergens: item.allergens,
      },
      effective.diet ?? user.diet,
      effective.excludeAllergens ?? user.allergens
    );

    if (
      effective.maxEtaMinutes !== undefined &&
      item.etaMinutes > effective.maxEtaMinutes
    ) {
      throw new DomainError({
        code: "CONSTRAINT_VIOLATION",
        message: `"${item.name}" ETA (${item.etaMinutes} min) exceeds your ${effective.maxEtaMinutes} min cap.`,
        nextStep: "Remove the item or choose a closer restaurant.",
        httpStatus: 422,
      });
    }
  }

  if (
    effective.maxTotal !== undefined &&
    cartView.totalAmount > effective.maxTotal
  ) {
    throw new DomainError({
      code: "CONSTRAINT_VIOLATION",
      message: `Cart total ₹${cartView.totalAmount} exceeds your ₹${effective.maxTotal} budget cap.`,
      nextStep: "Reduce quantities or remove items to fit your budget.",
      httpStatus: 422,
    });
  }
}

export async function previewOrder(user: SafeUser, now: Date = new Date()) {
  const db = getDb();
  const cartView = await viewCart(user, now);

  if (!cartView.restaurant || cartView.items.length === 0) {
    throw new DomainError({
      code: "EMPTY_CART",
      message: "Your cart is empty.",
      nextStep: "Add at least one dish with add_to_cart before previewing.",
      httpStatus: 400,
    });
  }

  const [restRow] = await db
    .select()
    .from(restaurants)
    .where(eq(restaurants.id, cartView.restaurant.id))
    .limit(1);

  if (!restRow) {
    throw new DomainError({
      code: "NOT_FOUND",
      message: "Restaurant in cart no longer exists.",
      nextStep: "Clear your cart and search again.",
      httpStatus: 404,
    });
  }

  validateCartForCheckout(user, cartView, restRow, now);

  const etaMinutes = cartView.etaMinutes ?? 30;
  const requiresHighValueConfirm =
    cartView.totalAmount > HIGH_VALUE_THRESHOLD_INR;

  const cartHash = computeCartHash({
    userId: user.id,
    restaurantId: restRow.id,
    items: cartView.items,
    totalAmount: cartView.totalAmount,
    constraints: cartView.constraints,
  });

  const confirmationId = `conf_${crypto.randomBytes(18).toString("base64url")}`;
  const expiresAt = new Date(
    now.getTime() + CONFIRMATION_TTL_MINUTES * 60_000
  );

  await db.insert(orderConfirmations).values({
    id: confirmationId,
    userId: user.id,
    cartHash,
    totalAmount: cartView.totalAmount,
    etaMinutes,
    requiresHighValueConfirm,
    expiresAt,
  });

  return {
    confirmationId,
    expiresAt: expiresAt.toISOString(),
    restaurant: cartView.restaurant,
    items: cartView.items,
    totalAmount: cartView.totalAmount,
    etaMinutes,
    requiresHighValueConfirm,
    deliveryAddress: user.addressLine,
    constraints: cartView.constraints,
  };
}

export interface PlaceOrderInput {
  confirmationId: string;
  confirmHighValue?: boolean;
}

export async function placeOrder(
  user: SafeUser,
  input: PlaceOrderInput,
  now: Date = new Date()
) {
  if (!input.confirmationId || !input.confirmationId.trim()) {
    throw new DomainError({
      code: "CONFIRMATION_REQUIRED",
      message: "A confirmationId from preview_order is required.",
      nextStep: "Call preview_order first and pass its confirmationId.",
      httpStatus: 400,
    });
  }

  const db = getDb();
  const [conf] = await db
    .select()
    .from(orderConfirmations)
    .where(eq(orderConfirmations.id, input.confirmationId))
    .limit(1);

  if (!conf || conf.userId !== user.id) {
    throw new DomainError({
      code: "CONFIRMATION_INVALID",
      message: "Confirmation ID is invalid or does not belong to you.",
      nextStep: "Call preview_order to generate a fresh confirmationId.",
      httpStatus: 403,
    });
  }

  if (conf.consumedAt) {
    throw new DomainError({
      code: "CONFIRMATION_ALREADY_USED",
      message: "This confirmationId has already been used.",
      nextStep: "Call preview_order if you want to place a new order.",
      httpStatus: 409,
    });
  }

  if (conf.expiresAt.getTime() <= now.getTime()) {
    throw new DomainError({
      code: "CONFIRMATION_EXPIRED",
      message: "This confirmationId has expired (10 minute limit).",
      nextStep: "Call preview_order to get a fresh confirmationId.",
      httpStatus: 410,
    });
  }

  const cartView = await viewCart(user, now);
  if (!cartView.restaurant || cartView.items.length === 0) {
    throw new DomainError({
      code: "EMPTY_CART",
      message: "Your cart is empty.",
      nextStep: "Add items and call preview_order again.",
      httpStatus: 400,
    });
  }

  const currentHash = computeCartHash({
    userId: user.id,
    restaurantId: cartView.restaurant.id,
    items: cartView.items,
    totalAmount: cartView.totalAmount,
    constraints: cartView.constraints,
  });

  if (currentHash !== conf.cartHash) {
    throw new DomainError({
      code: "CART_CHANGED",
      message: "Your cart changed after preview_order was generated.",
      nextStep: "Call preview_order again to confirm the updated cart.",
      httpStatus: 409,
    });
  }

  const [restRow] = await db
    .select()
    .from(restaurants)
    .where(eq(restaurants.id, cartView.restaurant.id))
    .limit(1);

  if (!restRow) {
    throw new DomainError({
      code: "NOT_FOUND",
      message: "Restaurant no longer exists.",
      nextStep: "Clear your cart and choose another restaurant.",
      httpStatus: 404,
    });
  }

  validateCartForCheckout(user, cartView, restRow, now);

  if (
    (cartView.totalAmount > HIGH_VALUE_THRESHOLD_INR ||
      conf.requiresHighValueConfirm) &&
    input.confirmHighValue !== true
  ) {
    throw new DomainError({
      code: "HIGH_VALUE_CONFIRMATION_REQUIRED",
      message: `Order total ₹${cartView.totalAmount} exceeds ₹${HIGH_VALUE_THRESHOLD_INR} and requires explicit high-value confirmation.`,
      nextStep:
        "Ask the user for a second explicit confirmation, then call place_order with confirmHighValue: true.",
      httpStatus: 400,
      details: { totalAmount: cartView.totalAmount },
    });
  }

  // Consume confirmation atomically (single-use)
  const [consumed] = await db
    .update(orderConfirmations)
    .set({ consumedAt: now })
    .where(
      and(
        eq(orderConfirmations.id, conf.id),
        eq(orderConfirmations.userId, user.id),
        isNull(orderConfirmations.consumedAt)
      )
    )
    .returning({ id: orderConfirmations.id });

  if (!consumed) {
    throw new DomainError({
      code: "CONFIRMATION_ALREADY_USED",
      message: "This confirmationId has already been consumed.",
      nextStep: "Call preview_order to start a new checkout.",
      httpStatus: 409,
    });
  }

  const orderId = `ORD-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
  const etaMinutes = cartView.etaMinutes ?? conf.etaMinutes;

  await db.insert(orders).values({
    id: orderId,
    userId: user.id,
    restaurantId: restRow.id,
    confirmationId: conf.id,
    totalAmount: cartView.totalAmount,
    etaMinutes,
    deliveryAddress: user.addressLine,
    deliveryLat: user.lat,
    deliveryLng: user.lng,
    placedAt: now,
  });

  await db.insert(orderItems).values(
    cartView.items.map((item) => ({
      orderId,
      dishId: item.dishId,
      dishName: item.name,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
    }))
  );

  // Clear cart and reset per-order constraints
  await db.delete(cartItems).where(eq(cartItems.cartId, cartView.cartId));
  await db
    .update(carts)
    .set({ restaurantId: null, constraints: {}, updatedAt: now })
    .where(eq(carts.id, cartView.cartId));

  return {
    orderId,
    status: "PLACED" as const,
    restaurant: cartView.restaurant,
    items: cartView.items,
    totalAmount: cartView.totalAmount,
    etaMinutes,
    deliveryAddress: user.addressLine,
    placedAt: now.toISOString(),
  };
}

export async function trackOrder(
  user: SafeUser,
  orderId?: string,
  now: Date = new Date()
) {
  const db = getDb();

  const [order] = orderId
    ? await db
        .select()
        .from(orders)
        .where(and(eq(orders.id, orderId), eq(orders.userId, user.id)))
        .limit(1)
    : await db
        .select()
        .from(orders)
        .where(eq(orders.userId, user.id))
        .orderBy(desc(orders.placedAt))
        .limit(1);

  if (!order) {
    throw new DomainError({
      code: "NOT_FOUND",
      message: orderId
        ? `Order "${orderId}" was not found for your account.`
        : "You have no orders yet.",
      nextStep: "Place an order first or check your orderId.",
      httpStatus: 404,
    });
  }

  const [rest] = await db
    .select()
    .from(restaurants)
    .where(eq(restaurants.id, order.restaurantId))
    .limit(1);

  const items = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id));

  const status = deriveOrderStatus(
    order.placedAt,
    order.etaMinutes,
    order.statusOverride,
    now
  );

  return {
    orderId: order.id,
    status,
    restaurant: rest
      ? { id: rest.id, name: rest.name, city: rest.city }
      : { id: order.restaurantId, name: "Unknown", city: user.city },
    items: items.map((i) => ({
      dishId: i.dishId,
      name: i.dishName,
      unitPrice: i.unitPrice,
      quantity: i.quantity,
    })),
    totalAmount: order.totalAmount,
    etaMinutes: order.etaMinutes,
    deliveryAddress: order.deliveryAddress,
    placedAt: order.placedAt.toISOString(),
    cancelledAt: order.cancelledAt ? order.cancelledAt.toISOString() : null,
  };
}

export async function cancelOrder(
  user: SafeUser,
  orderId: string,
  now: Date = new Date()
) {
  const db = getDb();
  const [order] = await db
    .select()
    .from(orders)
    .where(and(eq(orders.id, orderId), eq(orders.userId, user.id)))
    .limit(1);

  if (!order) {
    throw new DomainError({
      code: "NOT_FOUND",
      message: `Order "${orderId}" was not found for your account.`,
      nextStep: "Check your orderId with track_order.",
      httpStatus: 404,
    });
  }

  const currentStatus = deriveOrderStatus(
    order.placedAt,
    order.etaMinutes,
    order.statusOverride,
    now
  );

  if (currentStatus !== "PLACED" && currentStatus !== "ACCEPTED") {
    throw new DomainError({
      code: "CANNOT_CANCEL_ORDER",
      message: `Order ${order.id} is already "${currentStatus}" and can no longer be cancelled.`,
      nextStep: "Cancellation is only allowed while PLACED or ACCEPTED.",
      httpStatus: 409,
      details: { currentStatus },
    });
  }

  await db
    .update(orders)
    .set({ statusOverride: "CANCELLED", cancelledAt: now })
    .where(and(eq(orders.id, order.id), eq(orders.userId, user.id)));

  return {
    orderId: order.id,
    status: "CANCELLED" as const,
    cancelledAt: now.toISOString(),
  };
}
