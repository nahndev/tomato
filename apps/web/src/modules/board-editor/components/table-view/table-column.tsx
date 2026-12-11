"use client";

import { useDraggable } from "@dnd-kit/react";
import { getColumnSizeStyle, type BoardColumnItem, type BoardTemplate } from "@/modules/board";
import { Button, cn, Input, Typography } from "@tomato/ui";
import { GripVerticalIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { Fragment, type KeyboardEvent, type PointerEvent } from "react";
import { COLUMN_RESIZE_KEY_STEP } from "../../board-editor.constants";
import type { ColumnDraft } from "../../board-editor.types";
import { setColumnItem } from "../../utils/column";
import { getCommonDisplayTypes } from "../../utils/widget-value-types";
import { WidgetSelect } from "./widget-select";

interface TableColumnProps {
  column: ColumnDraft;
  templates: BoardTemplate[];
  isResizable: boolean;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (column: ColumnDraft) => void;
  onRemove: () => void;
  onResizeStart: () => void;
  onResize: (delta: number) => void;
  onInsertAfter: () => void;
  /** Only on the first column: the table edge before it. */
  onInsertBefore?: () => void;
  isAutoFocus: boolean;
}

function getSelectedEntries(column: ColumnDraft, templates: BoardTemplate[], exceptTemplateId?: string) {
  return Object.entries(column.items).flatMap(([templateId, item]) => {
    const widget = templates.find((template) => template.templateId === templateId)?.template.versions[0]?.snapshot.widgets[item.widgetId];
    return widget && templateId !== exceptTemplateId ? [{ widgetType: widget.type, property: item.property }] : [];
  });
}

/** The line shown on hover and the insert button above the table; the parent is the `group/divider`. */
function DividerContent({ onInsert }: { onInsert: () => void }) {
  return (
    <>
      <div className="w-0.5 bg-transparent motion-base group-hover/divider:bg-primary group-focus-visible/divider:bg-primary group-active/divider:bg-primary" />
      {/* Bridges the gap above the table, so the pointer can reach the button without losing the hover. */}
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

interface ResizeHandleProps {
  label: string;
  onResizeStart: () => void;
  onResize: (delta: number) => void;
  onInsert: () => void;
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

/** A table edge before the first / after the last column: no resize, only the insert button. */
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

function ColumnToolbar({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <div
      role="toolbar"
      aria-label={`${label} actions`}
      className="absolute bottom-full left-1/2 z-30 mb-2 flex h-9 max-w-full -translate-x-1/2 items-center gap-1 rounded-lg border border-border bg-card py-1 pr-1 pl-3 shadow-md"
    >
      <Typography className="truncate text-sm font-medium">{label}</Typography>
      <div className="mx-1 h-5 w-px shrink-0 bg-border" />
      <Button variant="ghost" size="icon-sm" aria-label="Remove column" className="shrink-0 text-danger hover:text-danger" onClick={onRemove}>
        <Trash2Icon />
      </Button>
    </div>
  );
}

export function TableColumn({
  column,
  templates,
  isResizable,
  isSelected,
  onSelect,
  onChange,
  onRemove,
  onResizeStart,
  onResize,
  onInsertAfter,
  onInsertBefore,
  isAutoFocus,
}: TableColumnProps) {
  const { ref: gripRef, isDragging } = useDraggable({ id: column.id });
  const isLabelMissing = Object.keys(column.items).length > 0 && column.label.trim().length === 0;

  function handleItemChange(templateId: string, item: BoardColumnItem | null) {
    const next = setColumnItem(column, templateId, item);
    const common = getCommonDisplayTypes(getSelectedEntries(next, templates));
    const isTypeValid = next.type !== null && (common === null || common.includes(next.type));
    onChange({ ...next, type: isTypeValid ? next.type : (common?.[0] ?? null) });
  }

  return (
    <div
      role="group"
      aria-label={column.label || "Column"}
      data-table-column
      style={getColumnSizeStyle(column.size)}
      aria-current={isSelected || undefined}
      className={cn(
        "relative flex min-w-0 flex-col",
        isSelected && "rounded-md outline-2 -outline-offset-2 outline-primary",
        isDragging && "rounded-md bg-primary/5 outline-2 -outline-offset-2 outline-primary outline-dashed",
      )}
      onPointerDown={onSelect}
      onFocus={onSelect}
    >
      {isSelected && !isDragging && <ColumnToolbar label={column.label.trim() || "Untitled column"} onRemove={onRemove} />}
      {onInsertBefore && <EdgeInsert side="left" onInsert={onInsertBefore} />}
      {isResizable ? (
        <ResizeHandle
          label={column.label || "column"}
          onResizeStart={onResizeStart}
          onResize={onResize}
          onInsert={onInsertAfter}
        />
      ) : (
        <EdgeInsert side="right" onInsert={onInsertAfter} />
      )}
      <div className="flex h-16 shrink-0 items-center gap-1 pr-2 pl-0.5">
        <button
          ref={gripRef}
          type="button"
          className="flex h-8 w-5 shrink-0 cursor-grab items-center justify-center rounded-sm text-muted-foreground hover:text-foreground active:cursor-grabbing"
          aria-label="Drag to reorder"
        >
          <GripVerticalIcon className="size-4" />
        </button>
        <Input
          value={column.label}
          onChange={(event) => onChange({ ...column, label: event.target.value })}
          placeholder="Label"
          aria-label="Column label"
          aria-invalid={isLabelMissing}
          autoFocus={isAutoFocus}
          className="min-w-0 flex-1 bg-card font-medium"
        />
      </div>
      {templates.map((template) => (
        <Fragment key={template.templateId}>
          <div className="h-11 shrink-0" />
          <div className="flex h-16 shrink-0 items-center px-3">
            <WidgetSelect
              template={template}
              allowedDisplayTypes={getCommonDisplayTypes(getSelectedEntries(column, templates, template.templateId))}
              value={column.items[template.templateId]}
              onChange={(item) => handleItemChange(template.templateId, item)}
            />
          </div>
        </Fragment>
      ))}
    </div>
  );
}
