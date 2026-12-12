"use client";

import type { Board, BoardColumn } from "@/modules/board";
import { Button, Spinner, Typography, type DataTableGroup } from "@tomato/ui";
import { DataTableEditor, DataTableEditorProvider } from "@tomato/ui/client";
import { CheckIcon, CircleAlertIcon, PlusIcon } from "lucide-react";
import { useEffect, useEffectEvent, useMemo, useState } from "react";
import { AUTO_SAVE_DELAY_MS } from "../../board-editor.constants";
import type { ColumnDraft, TemplateRow } from "../../board-editor.types";
import { createColumn, prepareColumns, setColumnItem } from "../../utils/column";
import { ViewSettingSection } from "../view-setting-section";
import { ColumnLabelHeader } from "./column-label-header";
import { TableViewToolbar } from "./table-view-toolbar";
import { TemplateGroupTitle } from "./template-group-title";
import { TemplateWidgetCell } from "./template-widget-cell";

interface TableViewSettingProps {
  board: Board;
  onSave: (setting: BoardColumn[]) => Promise<Board>;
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
  const [addedId, setAddedId] = useState<string | null>(null);

  const templateIds = useMemo(() => templates.map((template) => template.templateId), [templates]);
  const groups = useMemo<DataTableGroup<TemplateRow>[]>(
    () =>
      templates.map((template) => ({
        id: template.templateId,
        label: template.template.name,
        rows: [{ id: template.templateId, template }],
      })),
    [templates],
  );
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

  function insertColumn(slot: number) {
    const column = createColumn();
    setAddedId(column.id);
    setColumns((current) => [...current.slice(0, slot), column, ...current.slice(slot)]);
  }

  function removeColumn(id: string) {
    setColumns((current) => current.filter((column) => column.id !== id));
  }

  function handleClear(templateId: string) {
    setColumns((current) => current.map((column) => setColumnItem(column, templateId, null)));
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
      <DataTableEditorProvider onRemove={removeColumn}>
        {templates.length > 0 && (
          <TableViewToolbar
            isReverted={isReverted}
            onRevert={() => setColumns(initialColumns)}
            onAdd={() => insertColumn(columns.length)}
          />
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
          <DataTableEditor
            columns={columns}
            groups={groups}
            renderHeader={(column) => (
              <ColumnLabelHeader column={column} isAutoFocus={column.id === addedId} onChange={updateColumn} />
            )}
            renderGroup={(group) => <TemplateGroupTitle group={group} columns={columns} onClear={handleClear} />}
            renderCell={(column, row) => (
              <TemplateWidgetCell column={column} template={row.template} templates={templates} onChange={updateColumn} />
            )}
            onInsert={insertColumn}
            onChange={setColumns}
          />
        )}
      </DataTableEditorProvider>
    </ViewSettingSection>
  );
}
