import { describe, expect, it } from "vitest";
import { getSafeNextPath } from "./auth.utils";

describe("getSafeNextPath", () => {
  it("keeps a local path", () => {
    expect(getSafeNextPath("/system/boards?view=agenda", "/system")).toBe("/system/boards?view=agenda");
  });

  it("falls back for a missing or external target", () => {
    expect(getSafeNextPath(null, "/system")).toBe("/system");
    expect(getSafeNextPath("https://evil.example", "/system")).toBe("/system");
    expect(getSafeNextPath("//evil.example", "/system")).toBe("/system");
  });
});
