import { NextResponse } from "next/server";
import { z } from "zod";
import { DietSchema } from "@/lib/constants";
import { addToCart, clearCart, viewCart } from "@/lib/domain";
import {
  handleRouteError,
  requireAuthUser,
  unauthorizedResponse,
} from "@/lib/http";

const AddToCartBodySchema = z.object({
  dishId: z.string().min(1),
  quantity: z.number().int().min(0),
  action: z.enum(["add", "set", "remove"]).optional(),
  replaceCart: z.boolean().optional(),
  constraints: z
    .object({
      maxTotal: z.number().int().positive().optional(),
      maxEtaMinutes: z.number().int().positive().optional(),
      excludeAllergens: z.array(z.string().min(1)).optional(),
      diet: DietSchema.optional(),
    })
    .optional(),
});

export async function GET(req: Request) {
  const user = await requireAuthUser(req);
  if (!user) return unauthorizedResponse();

  try {
    const cart = await viewCart(user);
    return NextResponse.json(cart);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(req: Request) {
  const user = await requireAuthUser(req);
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    const parsed = AddToCartBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid add_to_cart payload",
            nextStep: "Provide dishId and non-negative integer quantity.",
            details: parsed.error.flatten(),
          },
        },
        { status: 400 }
      );
    }

    const cart = await addToCart(user, parsed.data);
    return NextResponse.json(cart);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(req: Request) {
  const user = await requireAuthUser(req);
  if (!user) return unauthorizedResponse();

  try {
    const cart = await clearCart(user);
    return NextResponse.json(cart);
  } catch (err) {
    return handleRouteError(err);
  }
}
