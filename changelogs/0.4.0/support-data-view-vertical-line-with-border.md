# Support vertical lines with borders in the data view

## Currently

- The data view has two components in `@tomato/ui` (`components/data-table`), both drawing only horizontal lines between rows; nothing separates columns vertically.
- `DataTable` (read-only, used by `BoardTableView`, `board/components/views/board-table-view.tsx`):
  - The table is wrapped in `rounded-lg border border-border bg-card`.
  - The header row is `border-b border-border bg-muted`, and each item row is `border-b border-border ... last:border-b-0`.
  - Columns sit side by side in a flex row with `gap-4` and `px-4`, so they are separated by whitespace only. With several narrow columns, or long truncated values, it is hard to tell where one column ends and the next begins.
  - The `renderRowActions` overlay (`absolute inset-y-0 right-0`, `bg-muted`) covers the last columns on hover.
- `DataTableEditor` (used by `TableViewSetting`, `/system/boards/[id]/settings/table`):
  - The wrapper is `rounded-lg border-2 border-border bg-card`.
  - `DataTableBackground` draws one layer of full-width horizontal stripes: header `h-16 border-b border-input/60 bg-muted`, group spacer `h-11 border-b border-border/50 bg-muted/50`, cell `h-16 border-b border-input/60`.
  - `DataTableEditorColumn` has no border. The only vertical marker between two columns is the `ResizeHandle` / `EdgeInsert` divider (`w-0.5 bg-transparent`), which turns `bg-primary` only on hover, focus or drag. Without that interaction, columns are not visually separated.
  - `DropHint` (`border-l-2 border-dashed`) and `DropIndicator` (`w-0.5 bg-primary`) show vertical lines only while a column is being dragged.
- Column widths come from `getColumnSizeStyle(column.size)`. `DataTableColumn` only has `id`, `label` and `size`, and neither component has a prop to show column borders.
- Neither `BoardTableSettings` (`@tomato/protocol`) nor the table view toolbar (`TableViewToolbar`: Revert, Add column, Remove column) has an option for the table's grid lines.

## Acceptance Criteria

- [x] `DataTable` draws a vertical line between every two columns, over the full height of the header and of each row
- [x] `DataTableEditor` draws a vertical line between every two columns on the header and the cells, not across the group rows
- [x] No line on the outer edges (the wrapper border already draws them); column proportions, truncation and row actions stay the same

## Solutions

- [x] `DataTable`: rows drop `items-center gap-4 px-4 py-*`; each header/cell becomes `flex min-w-0 items-center border-l border-border px-4 py-* first:border-l-0`, so the line spans the whole row and the padding lives in the cell
- [x] `DataTableEditorColumn`: the header and cell slots get `border-r border-input/60` unless `isLast`, matching the editor's horizontal lines; the group spacer stays unbordered so `renderGroup` is not crossed
