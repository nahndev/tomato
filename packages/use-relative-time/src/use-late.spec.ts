import { describe, expect, it } from "vitest";
import { formatLate, nextLateTick } from "./use-late";

const now = new Date(2026, 11, 3, 11, 40);

describe("formatLate", () => {
  it.each([
    [new Date(2026, 11, 3, 11, 40), "1 min late"],
    [new Date(2026, 11, 3, 11, 38), "2 min late"],
    [new Date(2026, 11, 3, 9, 10), "2 h late"],
    [new Date(2026, 11, 2, 9, 0), "1 day late"],
    [new Date(2026, 10, 30, 9, 0), "3 days late"],
  ])("formats a start at %s", (startAt, expected) => {
    expect(formatLate(startAt, now)).toBe(expected);
  });
});

const tickNow = new Date(2026, 11, 3, 11, 40, 20);

describe("nextLateTick", () => {
  it("waits for a future start", () => {
    expect(nextLateTick(new Date(2026, 11, 3, 12, 0), tickNow)).toBe(new Date(2026, 11, 3, 12, 0).getTime());
  });

  it("ticks each whole minute after a passed start", () => {
    expect(nextLateTick(new Date(2026, 11, 3, 11, 30), tickNow)).toBe(new Date(2026, 11, 3, 11, 41).getTime());
  });
});
