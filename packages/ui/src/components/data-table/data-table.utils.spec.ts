import { describe, expect, it } from "vitest";
import { COLUMN_MIN_WIDTH } from "./data-table.constants";
import type { DataTableColumn } from "./data-table.types";
import { getColumnSizeStyle, getDropSlot, moveColumn, resizeColumnPair } from "./data-table.utils";

describe("getColumnSizeStyle", () => {
  it("grows a column in proportion to its width", () => {
    expect(getColumnSizeStyle({ width: 200 })).toEqual({ flex: "200 1 0%" });
  });
});

describe("resizeColumnPair", () => {
  it("moves width between a column and the next one, keeping the total", () => {
    expect(resizeColumnPair([300, 400, 500], 0, 50)).toEqual([350, 350, 500]);
    expect(resizeColumnPair([300, 400, 500], 1, -100)).toEqual([300, 300, 600]);
  });

  it("keeps both columns at least at the min width", () => {
    expect(resizeColumnPair([300, 400], 0, 1000)).toEqual([700 - COLUMN_MIN_WIDTH, COLUMN_MIN_WIDTH]);
    expect(resizeColumnPair([300, 400], 0, -1000)).toEqual([COLUMN_MIN_WIDTH, 700 - COLUMN_MIN_WIDTH]);
  });

  it("rounds measured widths and leaves the last column alone", () => {
    expect(resizeColumnPair([300.4, 399.6], 0, 0)).toEqual([300, 400]);
    expect(resizeColumnPair([300, 400], 1, 50)).toEqual([300, 400]);
  });
});

describe("getDropSlot", () => {
  const centers = [100, 300, 500];

  it("drops before the first column whose center is right of the pointer", () => {
    expect(getDropSlot(centers, 50, 2)).toBe(0);
    expect(getDropSlot(centers, 450, 0)).toBe(2);
    expect(getDropSlot(centers, 900, 0)).toBe(3);
  });

  it("has no slot on the edges of the dragged column", () => {
    expect(getDropSlot(centers, 250, 1)).toBeNull();
    expect(getDropSlot(centers, 350, 1)).toBeNull();
  });
});

describe("moveColumn", () => {
  const column = (label: string): DataTableColumn => ({ id: label.toLowerCase(), label, size: { width: 300 } });
  const [a, b, c] = [column("A"), column("B"), column("C")];
  const labels = (columns: DataTableColumn[]) => columns.map(({ label }) => label);

  it("moves a column to the edge of the slot", () => {
    expect(labels(moveColumn([a, b, c], a.id, 3))).toEqual(["B", "C", "A"]);
    expect(labels(moveColumn([a, b, c], a.id, 2))).toEqual(["B", "A", "C"]);
    expect(labels(moveColumn([a, b, c], c.id, 0))).toEqual(["C", "A", "B"]);
  });

  it("keeps the same list on the edges of the column or for an unknown id", () => {
    const columns = [a, b, c];
    expect(moveColumn(columns, b.id, 1)).toBe(columns);
    expect(moveColumn(columns, b.id, 2)).toBe(columns);
    expect(moveColumn(columns, "missing", 0)).toBe(columns);
  });
});
