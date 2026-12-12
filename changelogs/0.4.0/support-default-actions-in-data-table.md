# Support default actions in the data table

## Currently

- `DataTable` (`@tomato/ui`, `components/data-table/data-table.tsx`) only draws the grid: props `columns`, `items` (`TRow extends { id }`), `renderHeader(column)`, `renderCell(column, item)`. It has no action slot, no row action column and no empty state; actions were kept out of the shared component on purpose when it was split from the board (`split-table-view-config-into-shared-component.md`).
- So each consumer builds its own actions inside a cell. `BoardTableView` passes a fake `Title` column (`{ id: "title", label: "Title", size: DEFAULT_COLUMN_SIZE }`) next to the board columns, tells them apart with `"items" in column`, and renders `SubmissionTitleCell`: the submission link (`after:absolute after:inset-0`, the whole row opens the submission) plus the delete `ConfirmDialog` button in a `relative z-10 ml-auto shrink-0` box.
- Before the split the delete button sat in its own trailing `w-8` cell with a matching empty header spacer; it now shares the width of the Title column, and any other table that wants a row action (open, delete, …) has to repeat the same cell, `z-10` box and confirm dialog by hand.
- The empty state is outside the table too: `BoardTableView` returns "No submissions yet." itself when `submissions` is empty.
- `DataTableEditor` follows the same rule: no actions UI, removal goes through `DataTableEditorProvider` (`removeSelected`, used by the board `TableViewToolbar`) or the Delete / Backspace key.

## Acceptance Criteria

- [x] Add new props renderRowActions
- [x] Action only show when hover onRow

## Solutions

- [x] `DataTable` takes an optional `renderRowActions(item)`; its output sits in a box over the right end of the row (`absolute inset-y-0 right-0 z-10`, `bg-muted` like the hovered row), so it takes no column width and the header needs no spacer
- [x] The box is `opacity-0`, shown on row hover (`group-hover:opacity-100`) and while it holds the focus (`focus-within:opacity-100`, keyboard users); `z-10` keeps it above a full-row link (`after:absolute after:inset-0`)
- [x] Board: the delete button moves out of the Title cell into `renderRowActions` (`DeleteSubmissionButton`); `SubmissionTitleCell` is the link only
