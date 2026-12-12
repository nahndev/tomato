"use client";

import { Input } from "@tomato/ui";
import type { ColumnDraft } from "../../board-editor.types";

interface ColumnLabelHeaderProps {
  column: ColumnDraft;
  isAutoFocus: boolean;
  onChange: (column: ColumnDraft) => void;
}

export function ColumnLabelHeader({
  column,
  isAutoFocus,
  onChange,
}: ColumnLabelHeaderProps) {
  return (
    <div className="flex h-full items-center px-3">
      <Input
        value={column.label}
        onChange={(event) => onChange({ ...column, label: event.target.value })}
        placeholder="Label"
        aria-label="Column label"
        aria-invalid={
          Object.keys(column.items).length > 0 &&
          column.label.trim().length === 0
        }
        autoFocus={isAutoFocus}
        className="h-8 min-w-0 flex-1 bg-card text-xs font-medium"
      />
    </div>
  );
}
