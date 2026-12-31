import { describe, expect, it } from "vitest";
import { parseUris } from "./clients.utils";

describe("parseUris", () => {
  it("reads one URL per line, without blanks or duplicates", () => {
    expect(parseUris(" https://a.test/cb \n\nhttps://b.test/cb\r\nhttps://a.test/cb")).toEqual([
      "https://a.test/cb",
      "https://b.test/cb",
    ]);
    expect(parseUris(" \n ")).toEqual([]);
  });
});
