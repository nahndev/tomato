import { SESSION_COOKIE } from "@/shared/constants/auth.constants";
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "./proxy";

function open(path: string, hasSession: boolean) {
  const headers = hasSession ? { cookie: `${SESSION_COOKIE}=token` } : undefined;
  return proxy(new NextRequest(`http://web.test${path}`, { headers })).headers.get("location");
}

describe("proxy", () => {
  it("sends a logged-out user to the login and keeps the page", () => {
    expect(open("/todos?view=all", false)).toBe("http://web.test/login?next=%2Ftodos%3Fview%3Dall");
    expect(open("/login", false)).toBeNull();
  });

  it("leaves the login page to a logged-in user only when the login was refused", () => {
    expect(open("/login", true)).toBe("http://web.test/system");
    expect(open("/login?next=%2Ftodos", true)).toBeNull();
    expect(open("/login?error=no-access", true)).toBeNull();
    expect(open("/todos", true)).toBeNull();
  });
});
