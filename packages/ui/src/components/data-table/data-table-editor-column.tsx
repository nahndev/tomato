"use client";

import { useDraggable } from "@dnd-kit/react";
import { GripHorizontalIcon, PlusIcon } from "lucide-react";
import { Fragment, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { COLUMN_RESIZE_KEY_STEP } from "./data-table.constants";
import type { DataTableColumn, DataTableGroup, DataTableRow } from "./data-table.types";
import { getColumnSizeStyle } from "./data-table.utils";

interface DataTableEditorColumnProps<TColumn extends DataTableColumn, TRow extends DataTableRow> {
  column: TColumn;
  index: number;
  groups: DataTableGroup<TRow>[];
  isLast: boolean;
  isSelected: boolean;
  renderHeader: (column: TColumn) => ReactNode;
  renderCell: (column: TColumn, row: TRow, group: DataTableGroup<TRow>) => ReactNode;
  onInsert: (slot: number) => void;
  onSelect: (isSelected: boolean) => void;
  onResizeStart: () => void;
  onResize: (delta: number) => void;
}

interface ResizeHandleProps {
  label: string;
  onResizeStart: () => void;
  onResize: (delta: number) => void;
  onInsert: () => void;
}

function DividerContent({ onInsert }: { onInsert: () => void }) {
  return (
    <>
      <div className="w-0.5 bg-transparent motion-base group-hover/divider:bg-primary group-focus-visible/divider:bg-primary group-active/divider:bg-primary" />
      <div className="absolute bottom-full flex h-7 w-6 cursor-default justify-center">
        <button
          type="button"
          aria-label="Insert a column here"
          className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground opacity-0 shadow-md motion-base group-focus-within/divider:opacity-100 group-hover/divider:opacity-100 hover:scale-110 focus-visible:opacity-100"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={onInsert}
        >
          <PlusIcon className="size-3.5" />
        </button>
      </div>
    </>
  );
}

function ResizeHandle({ label, onResizeStart, onResize, onInsert }: ResizeHandleProps) {
  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    const handle = event.currentTarget;
    const startX = event.clientX;
    handle.setPointerCapture(event.pointerId);
    onResizeStart();

    const handleMove = (moveEvent: globalThis.PointerEvent) => onResize(moveEvent.clientX - startX);
    const handleEnd = () => {
      handle.removeEventListener("pointermove", handleMove);
      handle.removeEventListener("pointerup", handleEnd);
      handle.removeEventListener("pointercancel", handleEnd);
    };
    handle.addEventListener("pointermove", handleMove);
    handle.addEventListener("pointerup", handleEnd);
    handle.addEventListener("pointercancel", handleEnd);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowLeft: -COLUMN_RESIZE_KEY_STEP, ArrowRight: COLUMN_RESIZE_KEY_STEP }[event.key];
    if (!step) return;
    event.preventDefault();
    onResizeStart();
    onResize(step);
  }

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={`Resize ${label}`}
      tabIndex={0}
      className="group/divider absolute inset-y-0 -right-1.5 z-20 flex w-3 cursor-col-resize touch-none justify-center outline-none"
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
    >
      <DividerContent onInsert={onInsert} />
    </div>
  );
}

function EdgeInsert({ side, onInsert }: { side: "left" | "right"; onInsert: () => void }) {
  return (
    <div
      className={cn(
        "group/divider absolute inset-y-0 z-20 flex w-3 justify-center",
        side === "left" ? "-left-1.5" : "-right-1.5",
      )}
    >
      <DividerContent onInsert={onInsert} />
    </div>
  );
}

export function DataTableEditorColumn<TColumn extends DataTableColumn, TRow extends DataTableRow>({
  column,
  index,
  groups,
  isLast,
  isSelected,
  renderHeader,
  renderCell,
  onInsert,
  onSelect,
  onResizeStart,
  onResize,
}: DataTableEditorColumnProps<TColumn, TRow>) {
  const { ref: gripRef, isDragging } = useDraggable({ id: column.id });

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement;
    const isControl = !event.currentTarget.contains(target) || target.closest("input, button, [role='combobox']") !== null;
    onSelect(isControl || !isSelected);
  }

  return (
    <div
      role="group"
      aria-label={column.label || "Column"}
      data-table-column
      style={getColumnSizeStyle(column.size)}
      aria-current={isSelected || undefined}
      className="relative flex min-w-0 flex-col"
      onPointerDown={handlePointerDown}
      onFocus={() => onSelect(true)}
    >
      {isDragging && (
        <div className="pointer-events-none absolute inset-0 z-30 rounded-md bg-background/50 backdrop-blur-[0.5px]" />
      )}
      {index === 0 && <EdgeInsert side="left" onInsert={() => onInsert(0)} />}
      {isLast ? (
        <EdgeInsert side="right" onInsert={() => onInsert(index + 1)} />
      ) : (
        <ResizeHandle
          label={column.label || "column"}
          onResizeStart={onResizeStart}
          onResize={onResize}
          onInsert={() => onInsert(index + 1)}
        />
      )}
      {isSelected && <div className="pointer-events-none absolute inset-1 z-20 rounded-md border-2 border-primary" />}
      {isSelected && (
        <button
          ref={gripRef}
          type="button"
          className="absolute top-[5px] left-1/2 z-30 flex h-4 w-8 -translate-x-1/2 -translate-y-1/2 cursor-grab items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm outline-none focus-ring active:cursor-grabbing"
          aria-label="Drag to reorder"
        >
          <GripHorizontalIcon className="size-3.5" />
        </button>
      )}
      <div className={cn("h-16 shrink-0", !isLast && "border-r border-input/60")}>{renderHeader(column)}</div>
      {groups.map((group) => (
        <Fragment key={group.id}>
          <div className="h-11 shrink-0" />
          {group.rows.map((row) => (
            <div key={row.id} className={cn("h-16 shrink-0", !isLast && "border-r border-input/60")}>
              {renderCell(column, row, group)}
            </div>
          ))}
        </Fragment>
      ))}
    </div>
  );
}
