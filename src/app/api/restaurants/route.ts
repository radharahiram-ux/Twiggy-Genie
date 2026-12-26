import { NextResponse } from "next/server";
import { searchRestaurants } from "@/lib/domain";
import {
  handleRouteError,
  requireAuthUser,
  unauthorizedResponse,
} from "@/lib/http";

export async function GET(req: Request) {
  const user = await requireAuthUser(req);
  if (!user) return unauthorizedResponse();

  try {
    const url = new URL(req.url);
    const sp = url.searchParams;
    const result = await searchRestaurants(user, {
      city: sp.get("city") ?? undefined,
      cuisine: sp.get("cuisine") ?? undefined,
      query: sp.get("query") ?? undefined,
      vegOnly: sp.get("veg") === "true" ? true : undefined,
      minSpiceLevel: sp.get("minSpiceLevel")
        ? Number(sp.get("minSpiceLevel"))
        : undefined,
      maxSpiceLevel: sp.get("maxSpiceLevel")
        ? Number(sp.get("maxSpiceLevel"))
        : undefined,
      maxPrice: sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined,
      minRating: sp.get("minRating") ? Number(sp.get("minRating")) : undefined,
      maxEtaMinutes: sp.get("maxEtaMinutes")
        ? Number(sp.get("maxEtaMinutes"))
        : undefined,
      includeClosed: sp.get("includeClosed") === "true",
      limit: sp.get("limit") ? Number(sp.get("limit")) : undefined,
    });
    return NextResponse.json(result);
  } catch (err) {
    return handleRouteError(err);
  }
}
