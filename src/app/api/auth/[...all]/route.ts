import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { toNextJsHandler } from "better-auth/next-js";
import { rateLimit } from "@/lib/rate-limit";

const handler = toNextJsHandler(auth);

function getRateLimitKey(request: NextRequest): string {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  return `auth:${ip}`;
}

export async function GET(request: NextRequest) {
  return handler.GET(request);
}

export async function POST(request: NextRequest) {
  // Rate limit auth endpoints: 20 requests per minute per IP
  const rl = rateLimit(getRateLimitKey(request), 20, 60_000);
  if (!rl.success) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.ceil((rl.resetAt - Date.now()) / 1000)),
        },
      }
    );
  }

  return handler.POST(request);
}
