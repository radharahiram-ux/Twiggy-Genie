import { NextResponse } from "next/server";
import { z } from "zod";
import { placeOrder } from "@/lib/domain";
import {
  handleRouteError,
  requireAuthUser,
  unauthorizedResponse,
} from "@/lib/http";

const PlaceOrderBodySchema = z.object({
  confirmationId: z.string().min(1),
  confirmHighValue: z.boolean().optional(),
});

export async function POST(req: Request) {
  const user = await requireAuthUser(req);
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    const parsed = PlaceOrderBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: "CONFIRMATION_REQUIRED",
            message: "confirmationId is required to place an order.",
            nextStep: "Call /api/orders/preview first to obtain a confirmationId.",
          },
        },
        { status: 400 }
      );
    }

    const order = await placeOrder(user, parsed.data);
    return NextResponse.json(order, { status: 201 });
  } catch (err) {
    return handleRouteError(err);
  }
}
