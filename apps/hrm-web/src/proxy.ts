import { SESSION_COOKIE } from "@/shared/constants/auth.constants";
import { getLoginUrl } from "@/shared/lib/login-url";
import { type NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname === "/login" || request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  return NextResponse.redirect(new URL(getLoginUrl({ next: `${pathname}${search}` }), request.url));
}

export const config = {
  // Pages only: the api (`/rest`), Next assets and files are left alone.
  matcher: ["/((?!rest/|_next/|.*\\..*).*)"],
};
