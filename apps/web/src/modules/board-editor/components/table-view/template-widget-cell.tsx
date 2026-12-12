"use client";

import type { BoardColumnItem, BoardTemplate } from "@/modules/board";
import type { ColumnDraft } from "../../board-editor.types";
import { setColumnItem } from "../../utils/column";
import { getCommonDisplayTypes } from "../../utils/widget-value-types";
import { WidgetSelect } from "./widget-select";

interface TemplateWidgetCellProps {
  column: ColumnDraft;
  template: BoardTemplate;
  templates: BoardTemplate[];
  onChange: (column: ColumnDraft) => void;
}

function getSelectedEntries(column: ColumnDraft, templates: BoardTemplate[], exceptTemplateId?: string) {
  return Object.entries(column.items).flatMap(([templateId, item]) => {
    const widget = templates.find((template) => template.templateId === templateId)?.template.versions[0]?.snapshot.widgets[item.widgetId];
    return widget && templateId !== exceptTemplateId ? [{ widgetType: widget.type, property: item.property }] : [];
  });
}

export function TemplateWidgetCell({ column, template, templates, onChange }: TemplateWidgetCellProps) {
  function handleChange(item: BoardColumnItem | null) {
    const next = setColumnItem(column, template.templateId, item);
    const common = getCommonDisplayTypes(getSelectedEntries(next, templates));
    const isTypeValid = next.type !== null && (common === null || common.includes(next.type));
    onChange({ ...next, type: isTypeValid ? next.type : (common?.[0] ?? null) });
  }

  return (
    <div className="flex h-full items-center px-3">
      <WidgetSelect
        template={template}
        allowedDisplayTypes={getCommonDisplayTypes(getSelectedEntries(column, templates, template.templateId))}
        value={column.items[template.templateId]}
        onChange={handleChange}
      />
    </div>
  );
}
