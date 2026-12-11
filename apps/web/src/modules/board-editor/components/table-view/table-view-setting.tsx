"use client";

import { DragDropProvider, DragOverlay, type DragEndEvent, type DragMoveEvent, type DragStartEvent } from "@dnd-kit/react";
import type { Board, BoardColumn, BoardTemplate } from "@/modules/board";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Spinner,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  Typography,
} from "@tomato/ui";
import {
  ArrowDownIcon,
  CheckIcon,
  CircleAlertIcon,
  EllipsisIcon,
  EyeIcon,
  FileTextIcon,
  MoveHorizontalIcon,
  PlusIcon,
  RotateCcwIcon,
  Trash2Icon,
} from "lucide-react";
import Link from "next/link";
import { Fragment, useEffect, useEffectEvent, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AUTO_SAVE_DELAY_MS } from "../../board-editor.constants";
import type { ColumnDraft } from "../../board-editor.types";
import { createColumn, getDropSlot, moveColumn, prepareColumns, resizeColumnPair, setColumnItem } from "../../utils/column";
import { ViewSettingSection } from "../view-setting-section";
import { TableColumn } from "./table-column";

interface TableViewSettingProps {
  board: Board;
  onSave: (setting: BoardColumn[]) => Promise<Board>;
}

interface DropTarget {
  slot: number;
  /** px from the left of the table */
  left: number;
}

interface TemplateRowsProps {
  templates: BoardTemplate[];
  columns: ColumnDraft[];
  onClear: (templateId: string) => void;
}

/** Row backgrounds and lines, drawn under the columns so they stay in place while a column moves; heights follow `TableColumn`. */
function TableBackground({ templates }: { templates: BoardTemplate[] }) {
  return (
    <div className="absolute inset-0 flex flex-col overflow-hidden rounded-[inherit]">
      <div className="h-16 shrink-0 border-b border-input/60 bg-muted" />
      {templates.map(({ templateId }) => (
        <Fragment key={templateId}>
          <div className="h-11 shrink-0 border-b border-border/50 bg-muted/50" />
          <div className="h-16 shrink-0 border-b border-input/60 last:border-b-0" />
        </Fragment>
      ))}
    </div>
  );
}

/** Drawn over the columns; its row heights follow `TableColumn`. */
function TemplateRows({ templates, columns, onClear }: TemplateRowsProps) {
  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col">
      <div className="h-16 shrink-0" />
      {templates.map(({ templateId, template }) => (
        <Fragment key={templateId}>
          <div className="flex h-11 shrink-0 items-center gap-2 px-4">
            <FileTextIcon className="size-3.5 shrink-0 text-muted-foreground" />
            <Typography className="truncate text-sm font-medium">{template.name}</Typography>
            <Typography className="text-xs text-muted-foreground">Template</Typography>
            <div className="pointer-events-auto ml-auto flex items-center gap-1">
              <Button asChild variant="ghost" size="icon-sm" aria-label={`Open ${template.name}`}>
                <Link href={`/templates/${templateId}`} target="_blank" rel="noreferrer">
                  <EyeIcon />
                </Link>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon-sm" aria-label={`More for ${template.name}`}>
                    <EllipsisIcon />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    disabled={!columns.some((column) => column.items[templateId])}
                    onSelect={() => onClear(templateId)}
                  >
                    <Typography>Clear widgets</Typography>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          <div className="h-16 shrink-0" />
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

/** Every edge the dragged column can be dropped on: a neutral `DropIndicator`. */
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

/** The line spans the table; the arrow sits above it, outside the table. */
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

function SaveStatus({ isInvalid, isFailed, isPending }: { isInvalid: boolean; isFailed: boolean; isPending: boolean }) {
  if (isInvalid) {
    return (
      <Typography as="p" className="flex shrink-0 items-center gap-1.5 text-sm whitespace-nowrap text-danger">
        <CircleAlertIcon className="size-4" />
        Every column with a widget needs a label
      </Typography>
    );
  }
  if (isFailed) {
    return (
      <Typography as="p" className="flex shrink-0 items-center gap-1.5 text-sm whitespace-nowrap text-danger">
        <CircleAlertIcon className="size-4" />
        Could not save
      </Typography>
    );
  }
  if (isPending) {
    return (
      <Typography as="p" className="flex shrink-0 items-center gap-1.5 text-sm whitespace-nowrap text-muted-foreground">
        <Spinner className="size-4" />
        Saving…
      </Typography>
    );
  }
  return (
    <Typography as="p" className="flex shrink-0 items-center gap-1.5 text-sm whitespace-nowrap text-muted-foreground">
      <CheckIcon className="size-4 text-success" />
      Saved automatically
    </Typography>
  );
}

export function TableViewSetting({ board, onSave }: TableViewSettingProps) {
  const { templates } = board;
  const [initialColumns] = useState<ColumnDraft[]>(board.tableSetting);
  const [columns, setColumns] = useState<ColumnDraft[]>(initialColumns);
  const [savedKey, setSavedKey] = useState(() => JSON.stringify(board.tableSetting));
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null);
  const [dropHints, setDropHints] = useState<DropTarget[]>([]);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const isTablePointer = useRef(false);
  const selectedColumn = columns.find((column) => column.id === selectedId);
  const resizeBase = useRef<number[]>([]);

  const templateIds = useMemo(() => templates.map((template) => template.templateId), [templates]);
  const preparedKey = useMemo(() => {
    const prepared = prepareColumns(columns, templateIds);
    return prepared && JSON.stringify(prepared);
  }, [columns, templateIds]);
  const isReverted = JSON.stringify(columns) === JSON.stringify(initialColumns);

  const save = useEffectEvent(async (key: string) => {
    try {
      await onSave(JSON.parse(key) as BoardColumn[]);
      setSavedKey(key);
      setFailedKey(null);
    } catch {
      setFailedKey(key);
    }
  });

  useEffect(() => {
    if (!preparedKey || preparedKey === savedKey || preparedKey === failedKey) return;
    const timer = window.setTimeout(() => void save(preparedKey), AUTO_SAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [preparedKey, savedKey, failedKey]);

  useEffect(() => {
    if (!selectedId) return;
    // Pointer events from portals (widget select) reach the table through the React tree, not the DOM.
    const handlePointerDown = () => {
      if (!isTablePointer.current) setSelectedId(null);
      isTablePointer.current = false;
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [selectedId]);

  /** The table and the toolbar keep the selection; any other pointer down clears it. */
  function markTablePointer() {
    isTablePointer.current = true;
  }

  function handleTableKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Escape" || !event.currentTarget.contains(event.target as Node)) return;
    setSelectedId(null);
  }

  function removeSelectedColumn() {
    setSelectedId(null);
    setColumns((current) => current.filter((column) => column.id !== selectedId));
  }

  function updateColumn(next: ColumnDraft) {
    setColumns((current) => current.map((column) => (column.id === next.id ? next : column)));
  }

  function insertColumn(index: number) {
    const column = createColumn();
    setAddedId(column.id);
    setColumns((current) => [...current.slice(0, index), column, ...current.slice(index)]);
  }

  function handleResizeStart() {
    const elements = rowRef.current?.querySelectorAll<HTMLElement>("[data-table-column]") ?? [];
    resizeBase.current = Array.from(elements, (element) => element.getBoundingClientRect().width);
  }

  function handleResize(index: number, delta: number) {
    const widths = resizeColumnPair(resizeBase.current, index, delta);
    setColumns((current) =>
      current.map((column, position) => (widths[position] === undefined ? column : { ...column, size: { width: widths[position] } })),
    );
  }

  function handleClear(templateId: string) {
    setColumns((current) => current.map((column) => setColumnItem(column, templateId, null)));
  }

  function getColumnRects() {
    return Array.from(rowRef.current?.querySelectorAll("[data-table-column]") ?? [], (element) => element.getBoundingClientRect());
  }

  /** The edge of `slot`, in px from the left of the table. */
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
    setColumns((current) => moveColumn(current, id, target.slot));
  }

  return (
    <ViewSettingSection
      title="Table view"
      description="Choose a widget for each template in every column. Drag a column edge to resize it; the board keeps the same proportions."
      actions={
        <SaveStatus
          isInvalid={preparedKey === null}
          isFailed={preparedKey !== null && preparedKey === failedKey}
          isPending={preparedKey !== null && preparedKey !== savedKey}
        />
      }
    >
      {templates.length > 0 && (
        <div role="toolbar" aria-label="Table columns" className="flex items-center gap-2" onPointerDownCapture={markTablePointer}>
          <div className="flex items-center gap-0.5 rounded-lg border border-border bg-card p-0.5 shadow-xs">
            <Button variant="ghost" size="sm" onClick={() => setColumns(initialColumns)} disabled={isReverted}>
              <RotateCcwIcon />
              <Typography>Revert</Typography>
            </Button>
            <div className="mx-0.5 h-5 w-px bg-border" />
            <Button variant="ghost" size="sm" onClick={() => insertColumn(columns.length)}>
              <PlusIcon />
              <Typography>Add column</Typography>
            </Button>
          </div>
          {selectedColumn && (
            <div className="flex items-center rounded-lg border border-border bg-card p-0.5 shadow-xs">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Remove column"
                      className="text-danger hover:text-danger"
                      onClick={removeSelectedColumn}
                    >
                      <Trash2Icon />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Remove column</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          )}
        </div>
      )}
      {templates.length === 0 ? (
        <Typography as="p" className="text-sm text-muted-foreground">Link a template first.</Typography>
      ) : columns.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border px-6 py-12 text-center">
          <Typography as="p" className="text-sm text-muted-foreground">No columns yet. Add one to show a widget on the board.</Typography>
          <Button variant="outline" onClick={() => insertColumn(columns.length)}>
            <PlusIcon />
            <Typography>Add column</Typography>
          </Button>
        </div>
      ) : (
        <div
          ref={tableRef}
          className="relative mt-3"
          onPointerDownCapture={markTablePointer}
          onKeyDown={handleTableKeyDown}
        >
          <div className="rounded-lg border-2 border-border bg-card">
            <div ref={rowRef} className="relative flex">
              <TableBackground templates={templates} />
              <TemplateRows templates={templates} columns={columns} onClear={handleClear} />
              <DragDropProvider onDragStart={handleDragStart} onDragMove={handleDragMove} onDragEnd={handleDragEnd}>
                {columns.map((column, index) => (
                  <TableColumn
                    key={column.id}
                    column={column}
                    templates={templates}
                    isResizable={index < columns.length - 1}
                    isSelected={column.id === selectedId}
                    onSelectChange={(isNext) => setSelectedId(isNext ? column.id : null)}
                    onChange={updateColumn}
                    onResizeStart={handleResizeStart}
                    onResize={(delta) => handleResize(index, delta)}
                    onInsertAfter={() => insertColumn(index + 1)}
                    onInsertBefore={index === 0 ? () => insertColumn(0) : undefined}
                    isAutoFocus={column.id === addedId}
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
      )}
    </ViewSettingSection>
  );
}
