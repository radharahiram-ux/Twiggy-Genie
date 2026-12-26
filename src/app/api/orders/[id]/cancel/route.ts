import { NextResponse } from "next/server";
import { cancelOrder } from "@/lib/domain";
import {
  handleRouteError,
  requireAuthUser,
  unauthorizedResponse,
} from "@/lib/http";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await requireAuthUser(req);
  if (!user) return unauthorizedResponse();

  try {
    const { id } = await context.params;
    const result = await cancelOrder(user, id);
    return NextResponse.json(result);
  } catch (err) {
    return handleRouteError(err);
  }
}
