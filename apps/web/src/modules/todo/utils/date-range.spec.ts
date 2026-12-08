import { describe, expect, it } from "vitest";
import { addDays, startOfDay, toRange } from "./date-range";

describe("date-range", () => {
  it("starts the day at midnight", () => {
    expect(startOfDay(new Date(2026, 11, 3, 8, 15))).toEqual(new Date(2026, 11, 3));
  });

  it("moves by whole days across months", () => {
    expect(addDays(new Date(2026, 10, 30), 1)).toEqual(new Date(2026, 11, 1));
    expect(addDays(new Date(2026, 11, 1), -1)).toEqual(new Date(2026, 10, 30));
  });

  it("serializes a range", () => {
    const from = new Date(2026, 11, 3);
    const to = new Date(2026, 11, 4);
    expect(toRange(from, to)).toEqual({ from: from.toISOString(), to: to.toISOString() });
  });
});
