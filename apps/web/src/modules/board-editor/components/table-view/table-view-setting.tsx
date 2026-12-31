"use client";

import type { Board, BoardColumn } from "@/modules/board";
import { Button, Typography, type DataTableGroup } from "@tomato/ui";
import { DataTableEditor, DataTableEditorProvider } from "@tomato/ui/client";
import { PlusIcon } from "lucide-react";
import { useMemo } from "react";
import type { TemplateRow } from "../../board-editor.types";
import { useSettingAutoSave } from "../../hooks/use-setting-auto-save";
import { useTableViewColumns } from "../../hooks/use-table-view-columns";
import { prepareColumns } from "../../utils/column";
import { SettingSaveStatus } from "../setting-save-status";
import { ViewSettingSection } from "../view-setting-section";
import { ColumnLabelHeader } from "./column-label-header";
import { TableViewToolbar } from "./table-view-toolbar";
import { TemplateGroupTitle } from "./template-group-title";
import { TemplateWidgetCell } from "./template-widget-cell";

interface TableViewSettingProps {
  board: Board;
  onSave: (setting: BoardColumn[]) => Promise<Board>;
}

export function TableViewSetting({ board, onSave }: TableViewSettingProps) {
  const { templates } = board;
  const { columns, addedId, isReverted, setColumns, revert, insertColumn, updateColumn, removeColumn, clearTemplate } =
    useTableViewColumns(board);
  const prepared = useMemo(
    () => prepareColumns(columns, templates.map((template) => template.templateId)),
    [columns, templates],
  );
  const status = useSettingAutoSave(prepared, onSave);

  const groups = useMemo<DataTableGroup<TemplateRow>[]>(
    () =>
      templates.map((template) => ({
        id: template.templateId,
        label: template.template.name,
        rows: [{ id: template.templateId, template }],
      })),
    [templates],
  );

  return (
    <ViewSettingSection
      title="Table view"
      description="Choose a widget for each template in every column. Drag a column edge to resize it; the board keeps the same proportions."
      actions={
        <SettingSaveStatus
          status={status}
          invalidMessage={prepared ? undefined : "Every column with a widget needs a label"}
        />
      }
    >
      <DataTableEditorProvider onRemove={removeColumn}>
        {templates.length > 0 && (
          <TableViewToolbar isReverted={isReverted} onRevert={revert} onAdd={() => insertColumn(columns.length)} />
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
            renderGroup={(group) => <TemplateGroupTitle group={group} columns={columns} onClear={clearTemplate} />}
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
