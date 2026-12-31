import { SESSION_COOKIE } from "@/shared/constants/auth.constants";
import { type NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const hasSession = request.cookies.has(SESSION_COOKIE);
  const isLoginPage = pathname === "/login";

  if (!hasSession && !isLoginPage) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }
  // `next` means the api refused the session, `error` that the login failed: redirecting back would loop.
  const isSessionRefused = searchParams.has("next") || searchParams.has("error");
  if (hasSession && isLoginPage && !isSessionRefused) return NextResponse.redirect(new URL("/system", request.url));
  return NextResponse.next();
}

export const config = {
  // Pages only: the api (`/rest`), Next assets and files are left alone.
  matcher: ["/((?!rest/|_next/|.*\\..*).*)"],
};
