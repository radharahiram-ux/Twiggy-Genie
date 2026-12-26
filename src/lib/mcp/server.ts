import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { SafeUser } from "@/lib/auth";
import { DietSchema } from "@/lib/constants";
import {
  addToCart,
  cancelOrder,
  DomainError,
  getMenu,
  placeOrder,
  previewOrder,
  searchRestaurants,
  trackOrder,
  viewCart,
} from "@/lib/domain";

function okResult<T extends Record<string, unknown>>(data: T) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
    structuredContent: data,
  };
}

function errResult(err: unknown) {
  if (err instanceof DomainError) {
    const payload = {
      code: err.code,
      message: err.message,
      nextStep: err.nextStep,
      ...(err.details ? { details: err.details } : {}),
    };
    return {
      isError: true as const,
      content: [{ type: "text" as const, text: JSON.stringify(payload) }],
    };
  }
  const payload = {
    code: "INTERNAL_ERROR",
    message: err instanceof Error ? err.message : "Unexpected error",
    nextStep: "Retry the tool call or check input arguments.",
  };
  return {
    isError: true as const,
    content: [{ type: "text" as const, text: JSON.stringify(payload) }],
  };
}

const DishSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number(),
  vegType: z.string(),
  jainFriendly: z.boolean(),
  spiceLevel: z.number(),
  allergens: z.array(z.string()),
  prepMinutes: z.number(),
  etaMinutes: z.number(),
  rating: z.number(),
});

const CartSchema = z.object({
  cartId: z.string(),
  restaurant: z
    .object({
      id: z.string(),
      name: z.string(),
      city: z.string(),
      cuisine: z.string(),
      isOpenNow: z.boolean(),
    })
    .nullable(),
  items: z.array(
    z.object({
      dishId: z.string(),
      name: z.string(),
      unitPrice: z.number(),
      quantity: z.number(),
      lineTotal: z.number(),
      vegType: z.string(),
      jainFriendly: z.boolean(),
      allergens: z.array(z.string()),
      prepMinutes: z.number(),
      etaMinutes: z.number(),
    })
  ),
  totalAmount: z.number(),
  etaMinutes: z.number().nullable(),
  constraints: z.object({
    diet: DietSchema.optional(),
    maxTotal: z.number().optional(),
    maxEtaMinutes: z.number().optional(),
    excludeAllergens: z.array(z.string()).optional(),
  }),
});

export function createTwiggyMcpServer(user: SafeUser): McpServer {
  const server = new McpServer({
    name: "twiggy-genie-mcp",
    version: "1.0.0",
  });

  server.registerTool(
    "search_restaurants",
    {
      title: "Search Restaurants",
      description:
        "Search open restaurants and safe matching dishes for the authenticated user, filtered by city, cuisine, veg, spice level, price, rating, and max ETA. Automatically filters out unsafe dishes for the user's diet/allergens and omits untrusted restaurant descriptions.",
      inputSchema: {
        city: z.string().optional().describe("Defaults to user's profile city."),
        cuisine: z.string().optional().describe("e.g. South Indian, Biryani, Chinese, Desserts."),
        query: z.string().optional().describe("Search restaurant name, cuisine, or dish name."),
        vegOnly: z.boolean().optional().describe("Restrict to vegetarian dishes."),
        minSpiceLevel: z.number().int().min(0).max(5).optional(),
        maxSpiceLevel: z.number().int().min(0).max(5).optional(),
        maxPrice: z.number().int().positive().optional().describe("Maximum dish price in INR."),
        minRating: z.number().min(0).max(5).optional(),
        maxEtaMinutes: z.number().int().positive().optional(),
        includeClosed: z.boolean().optional().describe("Include currently closed restaurants (default false)."),
        limit: z.number().int().min(1).max(25).optional(),
      },
      outputSchema: {
        city: z.string(),
        etaAssumption: z.string(),
        restaurants: z.array(
          z.object({
            id: z.string(),
            name: z.string(),
            city: z.string(),
            cuisine: z.string(),
            rating: z.number(),
            priceBand: z.number(),
            openHours: z.string(),
            isOpenNow: z.boolean(),
            distanceKm: z.number(),
            etaMinutes: z.number(),
            matchingDishes: z.array(DishSummarySchema),
          })
        ),
      },
      annotations: { readOnlyHint: true },
    },
    async (args) => {
      try {
        return okResult(await searchRestaurants(user, args));
      } catch (err) {
        return errResult(err);
      }
    }
  );

  server.registerTool(
    "get_menu",
    {
      title: "Get Restaurant Menu",
      description:
        "Get a restaurant's menu with ETA and safety status for the authenticated user. Omits untrusted restaurant descriptions.",
      inputSchema: {
        restaurantId: z.string().describe("Restaurant ID, e.g. R001."),
        safeOnly: z
          .boolean()
          .optional()
          .describe("Only return dishes safe for the user's diet and allergens (default true)."),
        query: z.string().optional(),
        maxPrice: z.number().int().positive().optional(),
        minSpiceLevel: z.number().int().min(0).max(5).optional(),
        maxSpiceLevel: z.number().int().min(0).max(5).optional(),
      },
      outputSchema: {
        restaurant: z.object({
          id: z.string(),
          name: z.string(),
          city: z.string(),
          cuisine: z.string(),
          rating: z.number(),
          priceBand: z.number(),
          openHours: z.string(),
          isOpenNow: z.boolean(),
          distanceKm: z.number(),
          travelMinutes: z.number(),
        }),
        dishes: z.array(
          DishSummarySchema.extend({
            isSafeForUser: z.boolean(),
          })
        ),
      },
      annotations: { readOnlyHint: true },
    },
    async (args) => {
      try {
        return okResult(await getMenu(user, args));
      } catch (err) {
        return errResult(err);
      }
    }
  );

  server.registerTool(
    "add_to_cart",
    {
      title: "Add, Update, or Remove Cart Item",
      description:
        "Add a dish, set its quantity ('make it two' via action='set'), remove it (quantity=0 or action='remove'), or swap restaurants (replaceCart=true). Enforces diet, allergens, IST open hours, and tighten-only request constraints.",
      inputSchema: {
        dishId: z.string().describe("Dish ID, e.g. D0001."),
        quantity: z.number().int().min(0).describe("Quantity (0 removes the item)."),
        action: z
          .enum(["add", "set", "remove"])
          .optional()
          .describe("'add' increments (default), 'set' sets exact quantity, 'remove' deletes."),
        replaceCart: z
          .boolean()
          .optional()
          .describe("Set true to replace items from another restaurant."),
        constraints: z
          .object({
            maxTotal: z.number().int().positive().optional(),
            maxEtaMinutes: z.number().int().positive().optional(),
            excludeAllergens: z.array(z.string().min(1)).optional(),
            diet: DietSchema.optional(),
          })
          .optional()
          .describe("Per-request constraints (can only tighten profile/cart rules, never loosen)."),
      },
      outputSchema: CartSchema.shape,
    },
    async (args) => {
      try {
        return okResult((await addToCart(user, args)) as unknown as Record<string, unknown>);
      } catch (err) {
        return errResult(err);
      }
    }
  );

  server.registerTool(
    "view_cart",
    {
      title: "View Cart",
      description: "View the authenticated user's current cart, total, ETA, and active constraints.",
      inputSchema: {},
      outputSchema: CartSchema.shape,
      annotations: { readOnlyHint: true },
    },
    async () => {
      try {
        return okResult((await viewCart(user)) as unknown as Record<string, unknown>);
      } catch (err) {
        return errResult(err);
      }
    }
  );

  server.registerTool(
    "preview_order",
    {
      title: "Preview Order",
      description:
        "Validate all guardrails and generate a single-use 10-minute confirmationId bound to the user and cart hash. Must be called before place_order.",
      inputSchema: {},
      outputSchema: {
        confirmationId: z.string(),
        expiresAt: z.string(),
        restaurant: z.object({
          id: z.string(),
          name: z.string(),
          city: z.string(),
          cuisine: z.string(),
          isOpenNow: z.boolean(),
        }),
        items: CartSchema.shape.items,
        totalAmount: z.number(),
        etaMinutes: z.number(),
        requiresHighValueConfirm: z.boolean(),
        deliveryAddress: z.string(),
        constraints: CartSchema.shape.constraints,
      },
    },
    async () => {
      try {
        return okResult(await previewOrder(user));
      } catch (err) {
        return errResult(err);
      }
    }
  );

  server.registerTool(
    "place_order",
    {
      title: "Place Order",
      description:
        "Atomically consume a confirmationId from preview_order and place the order. Requires confirmHighValue=true when totalAmount > ₹2,000.",
      inputSchema: {
        confirmationId: z.string().describe("Confirmation ID returned by preview_order."),
        confirmHighValue: z
          .boolean()
          .optional()
          .describe("Must be true when order total exceeds ₹2,000 after a second explicit user confirmation."),
      },
      outputSchema: {
        orderId: z.string(),
        status: z.string(),
        restaurant: z.object({
          id: z.string(),
          name: z.string(),
          city: z.string(),
          cuisine: z.string(),
          isOpenNow: z.boolean(),
        }),
        items: CartSchema.shape.items,
        totalAmount: z.number(),
        etaMinutes: z.number(),
        deliveryAddress: z.string(),
        placedAt: z.string(),
      },
    },
    async (args) => {
      try {
        return okResult(await placeOrder(user, args));
      } catch (err) {
        return errResult(err);
      }
    }
  );

  server.registerTool(
    "track_order",
    {
      title: "Track Order",
      description:
        "Get live status (PLACED → ACCEPTED → PREPARING → OUT_FOR_DELIVERY → DELIVERED or CANCELLED) for a specific orderId or the user's latest order.",
      inputSchema: {
        orderId: z.string().optional().describe("Optional order ID; defaults to latest order."),
      },
      outputSchema: {
        orderId: z.string(),
        status: z.string(),
        restaurant: z.object({
          id: z.string(),
          name: z.string(),
          city: z.string(),
        }),
        items: z.array(
          z.object({
            dishId: z.string(),
            name: z.string(),
            unitPrice: z.number(),
            quantity: z.number(),
          })
        ),
        totalAmount: z.number(),
        etaMinutes: z.number(),
        deliveryAddress: z.string(),
        placedAt: z.string(),
        cancelledAt: z.string().nullable(),
      },
      annotations: { readOnlyHint: true },
    },
    async (args) => {
      try {
        return okResult(await trackOrder(user, args.orderId));
      } catch (err) {
        return errResult(err);
      }
    }
  );

  server.registerTool(
    "cancel_order",
    {
      title: "Cancel Order",
      description: "Cancel an order. Allowed only while status is PLACED or ACCEPTED.",
      inputSchema: {
        orderId: z.string().describe("Order ID to cancel."),
      },
      outputSchema: {
        orderId: z.string(),
        status: z.string(),
        cancelledAt: z.string(),
      },
    },
    async (args) => {
      try {
        return okResult(await cancelOrder(user, args.orderId));
      } catch (err) {
        return errResult(err);
      }
    }
  );

  return server;
}
