import { describe, expect, it } from "vitest";
import { findTagTokens, findTitleTokens } from "./find-title-tokens";

const now = new Date(2026, 11, 3, 8, 15);

describe("findTagTokens", () => {
  it("finds the #tags with their normalized name", () => {
    expect(findTagTokens("Fix #Bug in #q4-release, ok")).toEqual([
      { kind: "tag", start: 4, end: 8, name: "bug" },
      { kind: "tag", start: 12, end: 23, name: "q4-release" },
    ]);
  });

  it("ignores a # inside a word, alone or before an invalid name", () => {
    expect(findTagTokens("C# and a#b, # and #!")).toEqual([]);
  });
});

describe("findTitleTokens", () => {
  it("returns the tags and the time info in text order", () => {
    expect(findTitleTokens("#design review tomorrow 10:00", now)).toEqual([
      { kind: "tag", start: 0, end: 7, name: "design" },
      { kind: "time", start: 15, end: 23 },
      { kind: "time", start: 24, end: 29 },
    ]);
  });

  it("does not read a tag as time info", () => {
    expect(findTitleTokens("Plan #today", now)).toEqual([{ kind: "tag", start: 5, end: 11, name: "today" }]);
    expect(findTitleTokens("Plan #week-today", now)).toEqual([{ kind: "tag", start: 5, end: 16, name: "week-today" }]);
  });
});
