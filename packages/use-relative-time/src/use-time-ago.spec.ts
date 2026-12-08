import { describe, expect, it } from "vitest";
import { describeTimeAgo, nextTimeAgoTick } from "./use-time-ago";

const NOW = new Date("2026-10-16T12:00:00Z");

describe("describeTimeAgo", () => {
  it.each([
    ["2026-10-16T11:59:40Z", "just now"],
    ["2026-10-16T11:55:00Z", "5 minutes ago"],
    ["2026-10-16T09:00:00Z", "3 hours ago"],
    ["2026-10-15T12:00:00Z", "yesterday"],
    ["2026-10-13T12:00:00Z", "3 days ago"],
    ["2026-10-02T12:00:00Z", "2 weeks ago"],
    ["2026-07-16T12:00:00Z", "3 months ago"],
    ["2024-10-16T12:00:00Z", "2 years ago"],
  ])("%s -> %s", (date, expected) => {
    expect(describeTimeAgo(new Date(date), NOW)).toBe(expected);
  });
});

const tickNow = new Date(2026, 11, 3, 11, 40, 20);

describe("nextTimeAgoTick", () => {
  it("ticks when a past date reaches the next count of its unit", () => {
    expect(nextTimeAgoTick(new Date(2026, 11, 3, 11, 40, 0), tickNow)).toBe(new Date(2026, 11, 3, 11, 41, 0).getTime());
    expect(nextTimeAgoTick(new Date(2026, 11, 3, 11, 35, 0), tickNow)).toBe(new Date(2026, 11, 3, 11, 41, 0).getTime());
    expect(nextTimeAgoTick(new Date(2026, 11, 3, 9, 0, 0), tickNow)).toBe(new Date(2026, 11, 3, 12, 0, 0).getTime());
  });

  it("ticks when a future date gets one count of its unit closer", () => {
    expect(nextTimeAgoTick(new Date(2026, 11, 3, 14, 0, 0), tickNow)).toBe(new Date(2026, 11, 3, 12, 0, 0).getTime());
  });
});
