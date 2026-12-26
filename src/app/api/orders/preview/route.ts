import { NextResponse } from "next/server";
import { previewOrder } from "@/lib/domain";
import {
  handleRouteError,
  requireAuthUser,
  unauthorizedResponse,
} from "@/lib/http";

export async function POST(req: Request) {
  const user = await requireAuthUser(req);
  if (!user) return unauthorizedResponse();

  try {
    const preview = await previewOrder(user);
    return NextResponse.json(preview);
  } catch (err) {
    return handleRouteError(err);
  }
}
