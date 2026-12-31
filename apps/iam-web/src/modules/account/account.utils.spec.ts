import { describe, expect, it } from "vitest";
import { describeDevice } from "./account.utils";

const CHROME = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";

describe("describeDevice", () => {
  it.each([
    [CHROME, "Chrome on macOS"],
    [`${CHROME} Edg/140.0.0.0`, "Edge on macOS"],
    ["Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Version/18.0 Mobile/15E148 Safari/604.1", "Safari on iOS"],
    ["Mozilla/5.0 (Linux; Android 15) Chrome/140.0.0.0 Mobile Safari/537.36", "Chrome on Android"],
    ["curl/8.7.1", "Unknown device"],
    [null, "Unknown device"],
  ])("reads %s", (userAgent, expected) => {
    expect(describeDevice(userAgent)).toBe(expected);
  });
});
