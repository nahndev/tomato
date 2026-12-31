import type { Board, BoardColumn } from "@/modules/board";
import { DisplayType, ValueType } from "@/shared/constants/board.constants";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useTableViewColumns } from "./use-table-view-columns";

const TEMPLATE_A = "template-a";
const ITEM = { widgetId: "w1", property: ValueType.DEFAULT };
const SAVED: BoardColumn = { id: "c1", type: DisplayType.TEXT, size: { width: 300 }, label: "Name", items: { [TEMPLATE_A]: ITEM } };

function board(tableSetting: BoardColumn[]): Board {
  return { tableSetting, templates: [{ templateId: TEMPLATE_A }] } as unknown as Board;
}

describe("useTableViewColumns", () => {
  it("starts from the saved columns", () => {
    const { result } = renderHook(() => useTableViewColumns(board([SAVED])));

    expect(result.current.columns).toEqual([SAVED]);
    expect(result.current.isReverted).toBe(true);
  });

  it("inserts, updates and removes columns, and reverts to the initial ones", () => {
    const { result } = renderHook(() => useTableViewColumns(board([SAVED])));

    act(() => result.current.insertColumn(0));
    const added = result.current.columns[0];
    expect(result.current.addedId).toBe(added.id);
    expect(result.current.isReverted).toBe(false);

    act(() => result.current.updateColumn({ ...added, label: "Due" }));
    expect(result.current.columns[0].label).toBe("Due");

    act(() => result.current.removeColumn(added.id));
    expect(result.current.columns).toEqual([SAVED]);

    act(() => result.current.clearTemplate(TEMPLATE_A));
    expect(result.current.columns[0].items).toEqual({});

    act(() => result.current.revert());
    expect(result.current.columns).toEqual([SAVED]);
  });
});
