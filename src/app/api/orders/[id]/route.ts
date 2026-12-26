import { NextResponse } from "next/server";
import { trackOrder } from "@/lib/domain";
import {
  handleRouteError,
  requireAuthUser,
  unauthorizedResponse,
} from "@/lib/http";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await requireAuthUser(req);
  if (!user) return unauthorizedResponse();

  try {
    const { id } = await context.params;
    const order = await trackOrder(user, id);
    return NextResponse.json(order);
  } catch (err) {
    return handleRouteError(err);
  }
}
