import { describe, expect, it } from "vitest";
import { getColumnSizeStyle } from "./column";

describe("getColumnSizeStyle", () => {
  it("grows a column in proportion to its width", () => {
    expect(getColumnSizeStyle({ width: 200 })).toEqual({ flex: "200 1 0%" });
  });
});
