import type { CSSProperties } from "react";
import { COLUMN_MIN_WIDTH } from "./data-table.constants";
import type { ColumnSize, DataTableColumn } from "./data-table.types";

export function getColumnSizeStyle({ width }: ColumnSize): CSSProperties {
  return { flex: `${width} 1 0%` };
}

export function resizeColumnPair(widths: number[], index: number, delta: number): number[] {
  const next = widths.map(Math.round);
  const pair = next[index] + next[index + 1];
  if (Number.isNaN(pair) || pair < COLUMN_MIN_WIDTH * 2) return next;
  const left = Math.round(Math.min(pair - COLUMN_MIN_WIDTH, Math.max(COLUMN_MIN_WIDTH, widths[index] + delta)));
  next[index] = left;
  next[index + 1] = pair - left;
  return next;
}

export function getDropSlot(centers: number[], x: number, sourceIndex: number): number | null {
  const slot = centers.filter((center) => center < x).length;
  return slot === sourceIndex || slot === sourceIndex + 1 ? null : slot;
}

export function moveColumn<TColumn extends DataTableColumn>(columns: TColumn[], id: string, slot: number): TColumn[] {
  const sourceIndex = columns.findIndex((column) => column.id === id);
  if (sourceIndex === -1 || slot === sourceIndex || slot === sourceIndex + 1) return columns;
  const next = [...columns];
  const [moved] = next.splice(sourceIndex, 1);
  next.splice(slot > sourceIndex ? slot - 1 : slot, 0, moved);
  return next;
}
