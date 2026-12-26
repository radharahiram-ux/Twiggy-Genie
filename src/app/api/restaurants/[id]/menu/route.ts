import { NextResponse } from "next/server";
import { getMenu } from "@/lib/domain";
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
    const sp = new URL(req.url).searchParams;
    const result = await getMenu(user, {
      restaurantId: id,
      safeOnly: sp.get("safeOnly") === "false" ? false : true,
      query: sp.get("query") ?? undefined,
      maxPrice: sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined,
    });
    return NextResponse.json(result);
  } catch (err) {
    return handleRouteError(err);
  }
}
