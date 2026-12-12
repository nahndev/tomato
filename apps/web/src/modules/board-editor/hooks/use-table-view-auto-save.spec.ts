import { DisplayType, ValueType } from "@tomato/constants";
import type { Board, BoardColumn } from "@/modules/board";
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AUTO_SAVE_DELAY_MS } from "../board-editor.constants";
import type { ColumnDraft } from "../board-editor.types";
import { useTableViewAutoSave } from "./use-table-view-auto-save";

const TEMPLATE_A = "template-a";
const COLUMN: BoardColumn = {
  id: "c1",
  type: DisplayType.TEXT,
  size: { width: 300 },
  label: "Name",
  items: { [TEMPLATE_A]: { widgetId: "w1", property: ValueType.DEFAULT } },
};
const BOARD = { tableSetting: [], templates: [{ templateId: TEMPLATE_A }] } as unknown as Board;

describe("useTableViewAutoSave", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("saves the prepared columns once the delay has passed", async () => {
    const onSave = vi.fn(async () => BOARD);
    const { result } = renderHook(() => useTableViewAutoSave(BOARD, [COLUMN], onSave));
    expect(result.current.isPending).toBe(true);

    await act(() => vi.advanceTimersByTimeAsync(AUTO_SAVE_DELAY_MS));

    expect(onSave).toHaveBeenCalledWith([COLUMN]);
    expect(result.current.isPending).toBe(false);
  });

  it("does not save an incomplete column", async () => {
    const onSave = vi.fn(async () => BOARD);
    const draft: ColumnDraft = { ...COLUMN, label: " " };
    const { result } = renderHook(() => useTableViewAutoSave(BOARD, [draft], onSave));

    await act(() => vi.advanceTimersByTimeAsync(AUTO_SAVE_DELAY_MS));

    expect(result.current.isInvalid).toBe(true);
    expect(onSave).not.toHaveBeenCalled();
  });

  it("reports a failed save and does not retry the same columns", async () => {
    const onSave = vi.fn(async () => {
      throw new Error("offline");
    });
    const { result } = renderHook(() => useTableViewAutoSave(BOARD, [COLUMN], onSave));

    await act(() => vi.advanceTimersByTimeAsync(AUTO_SAVE_DELAY_MS * 2));

    expect(result.current.isFailed).toBe(true);
    expect(onSave).toHaveBeenCalledTimes(1);
  });
});
