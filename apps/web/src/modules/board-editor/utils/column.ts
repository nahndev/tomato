import { DEFAULT_COLUMN_SIZE, type BoardColumn, type BoardColumnItem } from "@/modules/board";
import { generateId } from "@tomato/protocol";
import { COLUMN_MIN_WIDTH } from "../board-editor.constants";
import type { ColumnDraft } from "../board-editor.types";

export function createColumn(): ColumnDraft {
  return { id: generateId(), type: null, size: DEFAULT_COLUMN_SIZE, label: "", items: {} };
}

export function setColumnItem(column: ColumnDraft, templateId: string, item: BoardColumnItem | null): ColumnDraft {
  const items = { ...column.items };
  if (item) items[templateId] = item;
  else delete items[templateId];
  return { ...column, items };
}

export function isColumnReady(column: ColumnDraft): column is BoardColumn {
  return column.type !== null && column.label.trim().length > 0 && Object.keys(column.items).length > 0;
}

/** Columns without any widget are dropped; `null` when a column that has widgets is still incomplete. */
export function prepareColumns(columns: ColumnDraft[], templateIds: string[]): BoardColumn[] | null {
  const linked = new Set(templateIds);
  const used = columns
    .map((column) => ({
      ...column,
      label: column.label.trim(),
      items: Object.fromEntries(Object.entries(column.items).filter(([id]) => linked.has(id))),
    }))
    .filter((column) => Object.keys(column.items).length > 0);

  return used.every(isColumnReady) ? used : null;
}

/**
 * Moves `delta` px from the column after `index` to the column at `index` (negative: the other way), so the total
 * width stays the same; both keep at least `COLUMN_MIN_WIDTH`. Widths come back in whole px.
 */
export function resizeColumnPair(widths: number[], index: number, delta: number): number[] {
  const next = widths.map(Math.round);
  const pair = next[index] + next[index + 1];
  if (Number.isNaN(pair) || pair < COLUMN_MIN_WIDTH * 2) return next;
  const left = Math.round(Math.min(pair - COLUMN_MIN_WIDTH, Math.max(COLUMN_MIN_WIDTH, widths[index] + delta)));
  next[index] = left;
  next[index + 1] = pair - left;
  return next;
}

/** The edge (`0..centers.length`) a column dropped at `x` goes to; `null` on the edges of the column itself. */
export function getDropSlot(centers: number[], x: number, sourceIndex: number): number | null {
  const slot = centers.filter((center) => center < x).length;
  return slot === sourceIndex || slot === sourceIndex + 1 ? null : slot;
}

/** Moves the column to the edge `slot` (`0` before the first column, `columns.length` after the last). */
export function moveColumn(columns: ColumnDraft[], id: string, slot: number): ColumnDraft[] {
  const sourceIndex = columns.findIndex((column) => column.id === id);
  if (sourceIndex === -1 || slot === sourceIndex || slot === sourceIndex + 1) return columns;
  const next = [...columns];
  const [moved] = next.splice(sourceIndex, 1);
  next.splice(slot > sourceIndex ? slot - 1 : slot, 0, moved);
  return next;
}
