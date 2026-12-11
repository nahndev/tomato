"use client";

import { DragDropProvider, DragOverlay, type DragEndEvent } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import type { Board, BoardColumn, BoardTemplate } from "@/modules/board";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Spinner,
  Typography,
} from "@tomato/ui";
import {
  CheckIcon,
  CircleAlertIcon,
  EllipsisIcon,
  EyeIcon,
  FileTextIcon,
  GripVerticalIcon,
  PlusIcon,
  RotateCcwIcon,
} from "lucide-react";
import Link from "next/link";
import { Fragment, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { AUTO_SAVE_DELAY_MS } from "../../board-editor.constants";
import type { ColumnDraft } from "../../board-editor.types";
import { createColumn, moveColumn, prepareColumns, resizeColumnPair, setColumnItem } from "../../utils/column";
import { ViewSettingSection } from "../view-setting-section";
import { TableColumn } from "./table-column";

interface TableViewSettingProps {
  board: Board;
  onSave: (setting: BoardColumn[]) => Promise<Board>;
}

interface TemplateRowsProps {
  templates: BoardTemplate[];
  columns: ColumnDraft[];
  onClear: (templateId: string) => void;
}

/** Row backgrounds and lines, drawn under the columns so they stay in place while a column moves; heights follow `TableColumn`. */
function TableBackground({ templates }: { templates: BoardTemplate[] }) {
  return (
    <div className="absolute inset-0 flex flex-col">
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
            <FileTextIcon className="size-4 shrink-0 text-muted-foreground" />
            <Typography className="truncate font-medium">{template.name}</Typography>
            <Typography className="text-sm text-muted-foreground">Template</Typography>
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

function ColumnDragPreview({ column }: { column: ColumnDraft | undefined }) {
  const widgetCount = column ? Object.keys(column.items).length : 0;
  return (
    <div className="flex h-12 w-56 items-center gap-2 rounded-lg border border-border bg-card px-2 shadow-xl ring-1 ring-primary/40">
      <GripVerticalIcon className="size-4 shrink-0 text-muted-foreground" />
      <Typography className="min-w-0 flex-1 truncate font-medium">{column?.label.trim() || "Untitled column"}</Typography>
      <Typography className="shrink-0 text-xs text-muted-foreground">
        {widgetCount} widget{widgetCount === 1 ? "" : "s"}
      </Typography>
    </div>
  );
}

function SaveStatus({ isInvalid, isFailed, isPending }: { isInvalid: boolean; isFailed: boolean; isPending: boolean }) {
  if (isInvalid) {
    return (
      <Typography as="p" className="flex items-center gap-1.5 text-sm text-danger">
        <CircleAlertIcon className="size-4" />
        Every column with a widget needs a label
      </Typography>
    );
  }
  if (isFailed) {
    return (
      <Typography as="p" className="flex items-center gap-1.5 text-sm text-danger">
        <CircleAlertIcon className="size-4" />
        Could not save
      </Typography>
    );
  }
  if (isPending) {
    return (
      <Typography as="p" className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Spinner className="size-4" />
        Saving…
      </Typography>
    );
  }
  return (
    <Typography as="p" className="flex items-center gap-1.5 text-sm text-muted-foreground">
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
  const rowRef = useRef<HTMLDivElement>(null);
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

  function updateColumn(next: ColumnDraft) {
    setColumns((current) => current.map((column) => (column.id === next.id ? next : column)));
  }

  function handleAdd() {
    setColumns((current) => [...current, createColumn()]);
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

  function handleDragEnd(event: DragEndEvent) {
    const { source } = event.operation;
    if (event.canceled || !source || !isSortable(source) || typeof source.id !== "string") return;
    const { id, index } = source;
    setColumns((current) => moveColumn(current, id, index));
  }

  return (
    <ViewSettingSection
      title="Table view"
      description="Choose a widget for each template in every column. Drag a column edge to resize it; the board keeps the same proportions."
      actions={
        <>
          <SaveStatus
            isInvalid={preparedKey === null}
            isFailed={preparedKey !== null && preparedKey === failedKey}
            isPending={preparedKey !== null && preparedKey !== savedKey}
          />
          <Button variant="outline" onClick={() => setColumns(initialColumns)} disabled={isReverted}>
            <RotateCcwIcon />
            <Typography>Revert</Typography>
          </Button>
          <Button variant="outline" onClick={handleAdd} disabled={templates.length === 0}>
            <PlusIcon />
            <Typography>Add column</Typography>
          </Button>
        </>
      }
    >
      {templates.length === 0 ? (
        <Typography as="p" className="text-sm text-muted-foreground">Link a template first.</Typography>
      ) : columns.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border px-6 py-12 text-center">
          <Typography as="p" className="text-sm text-muted-foreground">No columns yet. Add one to show a widget on the board.</Typography>
          <Button variant="outline" onClick={handleAdd}>
            <PlusIcon />
            <Typography>Add column</Typography>
          </Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div ref={rowRef} className="relative flex">
            <TableBackground templates={templates} />
            <TemplateRows templates={templates} columns={columns} onClear={handleClear} />
            <DragDropProvider onDragEnd={handleDragEnd}>
              {columns.map((column, index) => (
                <TableColumn
                  key={column.id}
                  column={column}
                  index={index}
                  templates={templates}
                  isResizable={index < columns.length - 1}
                  onChange={updateColumn}
                  onRemove={(id) => setColumns((current) => current.filter((entry) => entry.id !== id))}
                  onResizeStart={handleResizeStart}
                  onResize={(delta) => handleResize(index, delta)}
                />
              ))}
              <DragOverlay dropAnimation={null}>
                {(source) => <ColumnDragPreview column={columns.find((column) => column.id === source.id)} />}
              </DragOverlay>
            </DragDropProvider>
          </div>
        </div>
      )}
    </ViewSettingSection>
  );
}
