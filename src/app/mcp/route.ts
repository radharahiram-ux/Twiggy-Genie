import { NextResponse } from "next/server";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { getUserFromBearerHeader } from "@/lib/auth";
import { createTwiggyMcpServer } from "@/lib/mcp/server";

export const maxDuration = 60;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, Accept, Mcp-Session-Id, MCP-Protocol-Version",
};

export async function POST(req: Request) {
  const user = await getUserFromBearerHeader(req.headers.get("authorization"));
  if (!user) {
    return NextResponse.json(
      {
        error: {
          code: "UNAUTHORIZED",
          message: "Missing or invalid Bearer token.",
          nextStep:
            "Provide Authorization: Bearer <token> from /tokens or POST /api/eval/token.",
        },
      },
      { status: 401, headers: CORS_HEADERS }
    );
  }

  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  const server = createTwiggyMcpServer(user);

  try {
    await server.connect(transport);
    const response = await transport.handleRequest(req);
    for (const [k, v] of Object.entries(CORS_HEADERS)) {
      response.headers.set(k, v);
    }
    return response;
  } finally {
    await server.close().catch(() => {});
    await transport.close().catch(() => {});
  }
}

export async function GET() {
  return new NextResponse("Method Not Allowed (stateless MCP uses POST)", {
    status: 405,
    headers: { ...CORS_HEADERS, Allow: "POST, OPTIONS" },
  });
}

export async function DELETE() {
  return new NextResponse("Method Not Allowed (stateless MCP uses POST)", {
    status: 405,
    headers: { ...CORS_HEADERS, Allow: "POST, OPTIONS" },
  });
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}
