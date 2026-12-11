import { DisplayType, ValueType } from "@tomato/constants";
import { describe, expect, it } from "vitest";
import type { ColumnDraft } from "../board-editor.types";
import { COLUMN_MIN_WIDTH } from "../board-editor.constants";
import { createColumn, getDropSlot, moveColumn, prepareColumns, resizeColumnPair, setColumnItem } from "./column";

const TEMPLATE_A = "template-a";
const TEMPLATE_B = "template-b";
const ITEM = { widgetId: "w1", property: ValueType.DEFAULT };

function ready(overrides: Partial<ColumnDraft> = {}): ColumnDraft {
  return { ...createColumn(), type: DisplayType.TEXT, label: "Name", items: { [TEMPLATE_A]: ITEM }, ...overrides };
}

describe("setColumnItem", () => {
  it("sets and removes the item of a template", () => {
    const column = setColumnItem(createColumn(), TEMPLATE_A, ITEM);
    expect(column.items).toEqual({ [TEMPLATE_A]: ITEM });

    expect(setColumnItem(column, TEMPLATE_A, null).items).toEqual({});
  });
});

describe("prepareColumns", () => {
  it("drops columns without widgets and trims labels", () => {
    const columns = prepareColumns([ready({ label: "  Name  " }), createColumn()], [TEMPLATE_A]);

    expect(columns).toHaveLength(1);
    expect(columns?.[0].label).toBe("Name");
  });

  it("drops items of templates that are no longer linked", () => {
    const columns = prepareColumns([ready({ items: { [TEMPLATE_A]: ITEM, [TEMPLATE_B]: ITEM } })], [TEMPLATE_A]);

    expect(Object.keys(columns?.[0].items ?? {})).toEqual([TEMPLATE_A]);
  });

  it("returns null while a column with widgets has no label or type", () => {
    expect(prepareColumns([ready({ label: " " })], [TEMPLATE_A])).toBeNull();
    expect(prepareColumns([ready({ type: null })], [TEMPLATE_A])).toBeNull();
  });

  it("accepts a board without columns", () => {
    expect(prepareColumns([], [])).toEqual([]);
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
  const [a, b, c] = [ready({ label: "A" }), ready({ label: "B" }), ready({ label: "C" })];
  const labels = (columns: ColumnDraft[]) => columns.map((column) => column.label);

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
