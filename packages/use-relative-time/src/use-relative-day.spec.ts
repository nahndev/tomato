import { describe, expect, it } from "vitest";
import { formatDay, formatDayTime } from "./use-relative-day";

const now = new Date(2026, 11, 3, 8, 15);

describe("formatDayTime", () => {
  it("names the nearby days", () => {
    expect(formatDayTime(new Date(2026, 11, 3, 9, 30), now)).toBe("Today 09:30");
    expect(formatDayTime(new Date(2026, 11, 4, 14, 0), now)).toBe("Tomorrow 14:00");
    expect(formatDayTime(new Date(2026, 11, 2, 7, 5), now)).toBe("Yesterday 07:05");
  });

  it("shows the date otherwise, with the year only when it differs", () => {
    expect(formatDayTime(new Date(2026, 11, 22, 10, 0), now)).toBe("22/12 10:00");
    expect(formatDayTime(new Date(2027, 0, 5, 10, 0), now)).toBe("05/01/2027 10:00");
  });
});

describe("formatDay", () => {
  it("names the nearby days and shows the date otherwise", () => {
    expect(formatDay(new Date(2026, 11, 2, 23, 0), now)).toBe("Yesterday");
    expect(formatDay(new Date(2026, 10, 28), now)).toBe("28/11");
    expect(formatDay(new Date(2025, 10, 28), now)).toBe("28/11/2025");
  });
});
