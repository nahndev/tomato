import type { ReactNode } from "react";
import type { DataTableColumn, DataTableRow } from "./data-table.types";
import { getColumnSizeStyle } from "./data-table.utils";

export interface DataTableProps<
  TColumn extends DataTableColumn,
  TRow extends DataTableRow,
> {
  columns: TColumn[];
  items: TRow[];
  renderHeader: (column: TColumn) => ReactNode;
  renderCell: (column: TColumn, item: TRow) => ReactNode;
  renderRowLink?: (item: TRow) => ReactNode;
  renderRowActions?: (item: TRow) => ReactNode;
}

export function DataTable<
  TColumn extends DataTableColumn,
  TRow extends DataTableRow,
>({
  columns,
  items,
  renderHeader,
  renderCell,
  renderRowLink,
  renderRowActions,
}: DataTableProps<TColumn, TRow>) {
  return (
    <div
      role="table"
      className="flex flex-col overflow-x-auto rounded-lg border-2 border-border bg-card"
    >
      <div
        role="row"
        className="flex border-b-2 border-border bg-muted text-xs font-bold tracking-wider text-foreground uppercase"
      >
        {columns.map((column) => (
          <div
            key={column.id}
            role="columnheader"
            className="flex min-w-0 items-center px-6 py-4"
            style={getColumnSizeStyle(column.size)}
          >
            {renderHeader(column)}
          </div>
        ))}
      </div>
      {items.map((item) => (
        <div
          key={item.id}
          role="row"
          className="group relative flex border-b border-border text-sm last:border-b-0 hover:bg-selected"
        >
          {renderRowLink?.(item)}
          {columns.map((column) => (
            <div
              key={column.id}
              role="cell"
              className="flex min-w-0 items-center px-6 py-3"
              style={getColumnSizeStyle(column.size)}
            >
              {renderCell(column, item)}
            </div>
          ))}
          {renderRowActions && (
            <div className="absolute inset-y-0 right-0 z-10 flex items-center gap-1 pr-6 pl-2 opacity-0 group-hover:opacity-100 focus-within:opacity-100">
              {renderRowActions(item)}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
