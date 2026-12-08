import { SESSION_COOKIE } from "@tomato/constants";
import { type NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession = request.cookies.has(SESSION_COOKIE);
  const isLoginPage = pathname === "/login";

  if (!hasSession && !isLoginPage) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }
  if (hasSession && isLoginPage) return NextResponse.redirect(new URL("/system", request.url));
  return NextResponse.next();
}

export const config = {
  // Pages only: the api (`/rest`), Next assets and files are left alone.
  matcher: ["/((?!rest/|_next/|.*\\..*).*)"],
};
