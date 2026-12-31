import { describe, expect, it } from "vitest";
import { getLoginUrl } from "./login-url";

const getRedirectUri = (pathname: string) =>
  new URL(getLoginUrl("http://iam.test", pathname), "http://iam.test").searchParams.get("redirect_uri");

describe("getLoginUrl", () => {
  it("comes back to a registered page", () => {
    expect(getRedirectUri("/admin/accounts")).toBe("http://iam.test/admin/accounts");
  });

  it("falls back to the account page", () => {
    expect(getRedirectUri("/login")).toBe("http://iam.test/account");
  });
});
