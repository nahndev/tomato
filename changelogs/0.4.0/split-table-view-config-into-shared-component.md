# Split the board table view and its config into a shared table component

## Currently

- The configurable table exists only for boards, split across two modules:
  - Display: `BoardTableView` (`board/components/views/board-table-view.tsx`) renders a `div role="table"` by hand: a `bg-muted` header row with a fixed `Title` column (`DEFAULT_COLUMN_SIZE`) then one header per `BoardColumn`, then one row per `Submission` (title link to `getSubmissionPath`, a cell per column through `formatCell(column, submission)`, a delete `ConfirmDialog`). Column widths use `getColumnSizeStyle` (`flex: <width> 1 0%`, `board/utils/column.ts`, exported from `board`).
  - Config: `TableViewSetting` + `TableColumn` + `WidgetSelect` (`board-editor/components/table-view`, ~700 lines) on `/system/boards/[id]/settings/table`. It mixes generic table editing with board-only logic:
    - generic: column label, add / insert before / after (`DividerContent`, `EdgeInsert`), select + remove, resize between two columns (`ResizeHandle`, `resizeColumnPair`, `COLUMN_RESIZE_KEY_STEP`), drag and drop reorder (`@dnd-kit/react`, `getDropSlot`, `moveColumn`, `DropHint` / `DropIndicator`), `Revert` to the columns captured on open, auto save after `AUTO_SAVE_DELAY_MS` with `SaveStatus`;
    - board only: one group row + one `WidgetSelect` row per linked `BoardTemplate` (`TemplateRows`, `TableBackground`), the display type taken from `getCommonDisplayTypes`, `prepareColumns` dropping columns without a widget, saving to `Board.tableSetting`.
  - The editor row heights (`h-16`, `h-11`) are repeated between `TableBackground`, `TemplateRows` and `TableColumn` and kept in sync by hand.
- The column shape (`BoardColumn`: `id`, `label`, `size: { width }`, `type`, `items` per template) and the stored setting (`table_setting` Json column on `Board`, validated by the api) are board specific; no other record has a table setting.
- Other tables in the app are fixed in code and not configurable, e.g. `UserList` / `UserRow` use the `@tomato/ui` `Table` primitives (`table-fixed`, hard-coded columns and widths, responsive columns hidden with container queries).
- So every new table view that needs configurable columns (label, order, width, what a cell shows) would have to copy `BoardTableView` and the `board-editor` table editor.

## Acceptance Criteria

- [x] ~~Make new packages for this component (ask: suggest name)~~ (put into `@tomato/ui` instead)
- [x] Using this component for board table-view

## Solutions

- [x] `DataTableEditor` in `@tomato/ui` (`components/data-table`, exported from `@tomato/ui/client`; types `DataTableColumn`, `DataTableRow`, `DataTableGroup` from `@tomato/ui`)
- [x] `DataTable` in `@tomato/ui` for display (no groups): `columns`, `items` (`TRow extends { id }`), `renderHeader(column)`, `renderCell(column, item)`; it draws the rows and sizes the cells (`getColumnSizeStyle`), the content and its format come from the consumer. `BoardTableView` uses it: a `Title` column + the board columns, the delete button moves into the Title cell (`SubmissionTitleCell`); `board/utils/column.ts` removed
- [x] Props: `columns` (the consumer's column setting, `TColumn extends { id, label, size }`), `groups` (`{ id, label, rows: TRow[] }`, `TRow` generic); content through `renderHeader(column)`, `renderGroup(group)`, `renderCell(column, row, group)`; changes through `onInsert(slot)`, `onChange(columns)` (resize, reorder)
- [x] The editor owns the grid (row heights, background, resize, drag reorder, edge inserts); no actions UI: the consumer renders its toolbar, empty state and group actions
- [x] `DataTableEditorProvider` (`createStoreContext`, props `onRemove`) holds the selection: `useDataTableEditor` gives `selectedId`, `select`, `markPointerInside` (keep the selection on a pointer down outside the table) and `removeSelected`, so components around the editor (the board toolbar) remove the selected column
- [x] Remove: the toolbar Remove column (through the context) or Delete / Backspace outside text fields → `onRemove`
- [x] Board: `TableViewSetting` keeps auto save and wraps the toolbar (`TableViewToolbar`: Revert, Add column, Remove column) and the editor in `DataTableEditorProvider`; the label input (`renderHeader`, `ColumnLabelHeader`), the template title + open / Clear widgets (`renderGroup`, `TemplateGroupTitle`) and the widget select (`renderCell`, `TemplateWidgetCell`); one group per template with one row; `table-column.tsx` removed
- [x] `resizeColumnPair`, `getDropSlot`, `moveColumn`, `COLUMN_MIN_WIDTH`, `COLUMN_RESIZE_KEY_STEP` moved from `board-editor` into the component (tests in `@tomato/ui`, which now runs vitest and depends on `@dnd-kit/react`, `@tomato/store-context`)
