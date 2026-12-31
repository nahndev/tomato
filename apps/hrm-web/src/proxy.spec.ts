import { SESSION_COOKIE } from "@/shared/constants/auth.constants";
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "./proxy";

const open = (path: string, cookie?: string) =>
  proxy(new NextRequest(`http://hrm.test${path}`, { headers: cookie ? { cookie } : {} })).headers.get("location");

describe("proxy", () => {
  it("starts a login that comes back to the page", () => {
    expect(open("/departments/sales?page=2")).toBe(
      "http://hrm.test/rest/auth/login?next=%2Fdepartments%2Fsales%3Fpage%3D2",
    );
  });

  it("lets a session and the login page through", () => {
    expect(open("/departments/sales", `${SESSION_COOKIE}=token`)).toBeNull();
    expect(open("/login?error=failed")).toBeNull();
  });
});
