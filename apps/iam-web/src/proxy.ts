import { type NextRequest, NextResponse } from "next/server";

// Rewrites drop the client IP that Next puts in `x-forwarded-for`, unless it is set here:
// `iam-api` needs it to limit the login attempts.
export function proxy(request: NextRequest) {
  return NextResponse.next({ request: { headers: new Headers(request.headers) } });
}

export const config = { matcher: ["/rest/:path*", "/oauth/:path*"] };
