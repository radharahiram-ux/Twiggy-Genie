import { NextResponse } from "next/server";
import {
  getSessionUser,
  getUserFromBearerHeader,
  type SafeUser,
} from "./auth";
import { DomainError } from "./domain/errors";

export async function requireAuthUser(req: Request): Promise<SafeUser | null> {
  const authHeader = req.headers.get("authorization");
  if (authHeader) {
    return getUserFromBearerHeader(authHeader);
  }
  return getSessionUser();
}

export function unauthorizedResponse() {
  return NextResponse.json(
    {
      error: {
        code: "UNAUTHORIZED",
        message: "Authentication required.",
        nextStep: "Log in or provide a valid Bearer token.",
      },
    },
    { status: 401 }
  );
}

export function handleRouteError(err: unknown) {
  if (err instanceof DomainError) {
    return NextResponse.json(err.toJSON(), { status: err.httpStatus });
  }
  console.error("Unhandled route error:", err);
  return NextResponse.json(
    {
      error: {
        code: "INTERNAL_ERROR",
        message: "Unexpected server error.",
        nextStep: "Retry the request.",
      },
    },
    { status: 500 }
  );
}
