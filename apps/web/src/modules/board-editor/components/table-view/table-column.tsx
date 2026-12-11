"use client";

import { pointerIntersection } from "@dnd-kit/collision";
import { useSortable } from "@dnd-kit/react/sortable";
import { getColumnSizeStyle, type BoardColumnItem, type BoardTemplate } from "@/modules/board";
import { Button, cn, Input } from "@tomato/ui";
import { GripVerticalIcon, XIcon } from "lucide-react";
import { Fragment, type KeyboardEvent, type PointerEvent } from "react";
import { COLUMN_RESIZE_KEY_STEP } from "../../board-editor.constants";
import type { ColumnDraft } from "../../board-editor.types";
import { setColumnItem } from "../../utils/column";
import { getCommonDisplayTypes } from "../../utils/widget-value-types";
import { WidgetSelect } from "./widget-select";

interface TableColumnProps {
  column: ColumnDraft;
  index: number;
  templates: BoardTemplate[];
  isResizable: boolean;
  onChange: (column: ColumnDraft) => void;
  onRemove: (id: string) => void;
  onResizeStart: () => void;
  onResize: (delta: number) => void;
}

function getSelectedEntries(column: ColumnDraft, templates: BoardTemplate[], exceptTemplateId?: string) {
  return Object.entries(column.items).flatMap(([templateId, item]) => {
    const widget = templates.find((template) => template.templateId === templateId)?.template.versions[0]?.snapshot.widgets[item.widgetId];
    return widget && templateId !== exceptTemplateId ? [{ widgetType: widget.type, property: item.property }] : [];
  });
}

interface ResizeHandleProps {
  label: string;
  onResizeStart: () => void;
  onResize: (delta: number) => void;
}

function ResizeHandle({ label, onResizeStart, onResize }: ResizeHandleProps) {
  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    event.preventDefault();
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
      className="group/resize absolute inset-y-0 -right-1.5 z-20 flex w-3 cursor-col-resize touch-none justify-center outline-none"
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
    >
      <div className="w-0.5 bg-transparent motion-base group-hover/resize:bg-primary group-focus-visible/resize:bg-primary group-active/resize:bg-primary" />
    </div>
  );
}

export function TableColumn({
  column,
  index,
  templates,
  isResizable,
  onChange,
  onRemove,
  onResizeStart,
  onResize,
}: TableColumnProps) {
  // The drag card is much smaller than a column, so the column under the pointer is the target.
  const { ref, handleRef, isDragging } = useSortable({ id: column.id, index, collisionDetector: pointerIntersection });
  const isLabelMissing = Object.keys(column.items).length > 0 && column.label.trim().length === 0;

  function handleItemChange(templateId: string, item: BoardColumnItem | null) {
    const next = setColumnItem(column, templateId, item);
    const common = getCommonDisplayTypes(getSelectedEntries(next, templates));
    const isTypeValid = next.type !== null && (common === null || common.includes(next.type));
    onChange({ ...next, type: isTypeValid ? next.type : (common?.[0] ?? null) });
  }

  return (
    <div
      ref={ref}
      role="group"
      aria-label={column.label || "Column"}
      data-table-column
      style={getColumnSizeStyle(column.size)}
      className={cn(
        "relative flex min-w-0 flex-col",
        isDragging && "rounded-md bg-primary/5 outline-2 -outline-offset-2 outline-primary/50 outline-dashed *:invisible",
      )}
    >
      {isResizable && <ResizeHandle label={column.label || "column"} onResizeStart={onResizeStart} onResize={onResize} />}
      <div className="flex h-16 shrink-0 items-center gap-1 pr-2 pl-0.5">
        <button
          ref={handleRef}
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
          className="min-w-0 flex-1 bg-card font-medium"
        />
        <Button variant="ghost" size="icon-sm" aria-label="Remove column" onClick={() => onRemove(column.id)}>
          <XIcon />
        </Button>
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
