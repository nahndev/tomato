"use client";

import { DragDropProvider, DragOverlay, type DragEndEvent, type DragMoveEvent, type DragStartEvent } from "@dnd-kit/react";
import { ArrowDownIcon, MoveHorizontalIcon } from "lucide-react";
import { Fragment, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { DataTableEditorColumn } from "./data-table-editor-column";
import { useDataTableEditor, useDataTableEditorStore } from "./data-table-editor-provider";
import type { DataTableColumn, DataTableGroup, DataTableRow } from "./data-table.types";
import { getDropSlot, moveColumn, resizeColumnPair } from "./data-table.utils";

export interface DataTableEditorProps<TColumn extends DataTableColumn, TRow extends DataTableRow> {
  columns: TColumn[];
  groups: DataTableGroup<TRow>[];
  renderHeader: (column: TColumn) => ReactNode;
  renderGroup: (group: DataTableGroup<TRow>) => ReactNode;
  renderCell: (column: TColumn, row: TRow, group: DataTableGroup<TRow>) => ReactNode;
  onInsert: (slot: number) => void;
  onChange: (columns: TColumn[]) => void;
}

interface DropTarget {
  slot: number;
  left: number;
}

interface DataTableGroupRowsProps<TRow extends DataTableRow> {
  groups: DataTableGroup<TRow>[];
  renderGroup: (group: DataTableGroup<TRow>) => ReactNode;
}

function DataTableBackground<TRow extends DataTableRow>({ groups }: { groups: DataTableGroup<TRow>[] }) {
  return (
    <div className="absolute inset-0 flex flex-col overflow-hidden rounded-[inherit]">
      <div className="h-16 shrink-0 border-b border-input/60 bg-muted" />
      {groups.map((group) => (
        <Fragment key={group.id}>
          <div className="h-11 shrink-0 border-b border-border/50 bg-muted/50" />
          {group.rows.map((row) => (
            <div key={row.id} className="h-16 shrink-0 border-b border-input/60 last:border-b-0" />
          ))}
        </Fragment>
      ))}
    </div>
  );
}

function DataTableGroupRows<TRow extends DataTableRow>({ groups, renderGroup }: DataTableGroupRowsProps<TRow>) {
  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col">
      <div className="h-16 shrink-0" />
      {groups.map((group) => (
        <Fragment key={group.id}>
          <div className="h-11 shrink-0">{renderGroup(group)}</div>
          {group.rows.map((row) => (
            <div key={row.id} className="h-16 shrink-0" />
          ))}
        </Fragment>
      ))}
    </div>
  );
}

function ColumnDragPreview() {
  return (
    <div className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl">
      <MoveHorizontalIcon className="size-4" />
    </div>
  );
}

function DropHint({ left }: { left: number }) {
  return (
    <div className="pointer-events-none absolute inset-y-0 z-30 flex w-0 flex-col items-center" style={{ left }}>
      <div className="absolute -top-6 flex size-5 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground">
        <ArrowDownIcon className="size-3.5" />
      </div>
      <div className="flex-1 border-l-2 border-dashed border-muted-foreground/40" />
    </div>
  );
}

function DropIndicator({ left }: { left: number }) {
  return (
    <div className="pointer-events-none absolute inset-y-0 z-30 flex w-0 flex-col items-center" style={{ left }}>
      <div className="absolute -top-6 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
        <ArrowDownIcon className="size-3.5" />
      </div>
      <div className="w-0.5 flex-1 bg-primary" />
    </div>
  );
}

export function DataTableEditor<TColumn extends DataTableColumn, TRow extends DataTableRow>({
  columns,
  groups,
  renderHeader,
  renderGroup,
  renderCell,
  onInsert,
  onChange,
}: DataTableEditorProps<TColumn, TRow>) {
  const tableRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const resizeBase = useRef<number[]>([]);
  const store = useDataTableEditorStore();
  const selectedId = useDataTableEditor((state) => state.selectedId);
  const select = useDataTableEditor((state) => state.select);
  const markPointerInside = useDataTableEditor((state) => state.markPointerInside);
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null);
  const [dropHints, setDropHints] = useState<DropTarget[]>([]);

  useEffect(() => {
    if (!selectedId) return;
    const handlePointerDown = () => {
      if (!store.getState().isPointerInside) store.getState().select(null);
      store.setState({ isPointerInside: false });
    };
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Delete" && event.key !== "Backspace") return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest("input, textarea, select, [contenteditable='true'], [role='combobox'], [role='listbox'], [role='option']")) return;
      event.preventDefault();
      store.getState().removeSelected();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedId, store]);

  function handleTableKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Escape" || !event.currentTarget.contains(event.target as Node)) return;
    select(null);
  }

  function handleResizeStart() {
    const elements = rowRef.current?.querySelectorAll<HTMLElement>("[data-table-column]") ?? [];
    resizeBase.current = Array.from(elements, (element) => element.getBoundingClientRect().width);
  }

  function handleResize(index: number, delta: number) {
    const widths = resizeColumnPair(resizeBase.current, index, delta);
    onChange(
      columns.map((column, position) => (widths[position] === undefined ? column : { ...column, size: { width: widths[position] } })),
    );
  }

  function getColumnRects() {
    return Array.from(rowRef.current?.querySelectorAll("[data-table-column]") ?? [], (element) => element.getBoundingClientRect());
  }

  function getSlotLeft(rects: DOMRect[], slot: number) {
    const tableLeft = tableRef.current?.getBoundingClientRect().left ?? 0;
    return (slot === 0 ? rects[0].left : rects[slot - 1].right) - tableLeft;
  }

  function getDropTarget({ source, position }: DragMoveEvent["operation"]): DropTarget | null {
    const row = rowRef.current?.getBoundingClientRect();
    const sourceIndex = columns.findIndex((column) => column.id === source?.id);
    const { x, y } = position.current;
    if (!row || sourceIndex === -1 || x < row.left || x > row.right || y < row.top || y > row.bottom) return null;

    const rects = getColumnRects();
    const slot = getDropSlot(rects.map((rect) => rect.left + rect.width / 2), x, sourceIndex);
    return slot === null ? null : { slot, left: getSlotLeft(rects, slot) };
  }

  function handleDragStart(event: DragStartEvent) {
    const sourceIndex = columns.findIndex((column) => column.id === event.operation.source?.id);
    if (sourceIndex === -1) return;
    const rects = getColumnRects();
    const slots = Array.from({ length: columns.length + 1 }, (_, slot) => slot).filter((slot) => slot !== sourceIndex && slot !== sourceIndex + 1);
    setDropHints(slots.map((slot) => ({ slot, left: getSlotLeft(rects, slot) })));
  }

  function handleDragMove(event: DragMoveEvent) {
    const next = getDropTarget(event.operation);
    setDropTarget((current) => (current?.slot === next?.slot ? current : next));
  }

  function handleDragEnd(event: DragEndEvent) {
    const target = event.canceled ? null : getDropTarget(event.operation);
    const id = event.operation.source?.id;
    setDropTarget(null);
    setDropHints([]);
    if (!target || typeof id !== "string") return;
    onChange(moveColumn(columns, id, target.slot));
  }

  if (columns.length === 0) return null;

  return (
    <div ref={tableRef} className="relative mt-3" onPointerDownCapture={markPointerInside} onKeyDown={handleTableKeyDown}>
      <div className="rounded-lg border-2 border-border bg-card">
        <div ref={rowRef} className="relative flex">
          <DataTableBackground groups={groups} />
          <DataTableGroupRows groups={groups} renderGroup={renderGroup} />
          <DragDropProvider onDragStart={handleDragStart} onDragMove={handleDragMove} onDragEnd={handleDragEnd}>
            {columns.map((column, index) => (
              <DataTableEditorColumn
                key={column.id}
                column={column}
                index={index}
                groups={groups}
                isLast={index === columns.length - 1}
                isSelected={column.id === selectedId}
                renderHeader={renderHeader}
                renderCell={renderCell}
                onInsert={onInsert}
                onSelect={(isSelected) => select(isSelected ? column.id : null)}
                onResizeStart={handleResizeStart}
                onResize={(delta) => handleResize(index, delta)}
              />
            ))}
            <DragOverlay dropAnimation={null}>
              <ColumnDragPreview />
            </DragOverlay>
          </DragDropProvider>
        </div>
      </div>
      {dropHints
        .filter((hint) => hint.slot !== dropTarget?.slot)
        .map((hint) => (
          <DropHint key={hint.slot} left={hint.left} />
        ))}
      {dropTarget && <DropIndicator left={dropTarget.left} />}
    </div>
  );
}
