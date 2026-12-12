# Show a default board table view with some columns

## Currently

- A board starts with an empty table setting: `boards.table_setting` is `Json @default("[]")`, `createBoardSchema` (web) only sends the board name, and nothing fills `tableSetting` when templates are linked.
- The table view only exists once someone configures it: `BoardSubmissionPage` enables `BoardView.TABLE` only when `board.tableSetting.length > 0`, and the api answers `GET …/views/table` with `404` while the setting is empty (`BoardTableService.getViewSubmissions`). A new board (or one with only an agenda setting) shows "This board has no views yet." until a column is added in `/system/boards/[id]/settings/table`.
- Every configured column is template-bound: a `BoardColumn` (`id`, `label`, `size`, `type: DisplayType`, `items: Record<templateId, { widgetId, property }>`) reads a widget value from `submission.dataDisplays` (`formatCell`); there is no column for the submission's own fields (`createdAt`, `updatedAt`, template name, …), and the stored shape has no place for one: `items` is keyed by `templateId`, and `BoardTableSettings.referencesOnly` (protocol, used by the api on save) rejects a setting whose items name a template not linked to the board.
- The only built-in column is the hard-coded `Title` in `BoardTableView` (`{ id: "title", label: "Title", size: DEFAULT_COLUMN_SIZE }`, `submission.title` → template name → "Untitled", with the row link and the delete action), always first and not shown in the table view editor (`TableViewSetting` / `DataTableEditor` lists only `tableSetting`).
- A new column (`createColumn`, board-editor) starts empty: no label, no widget, `DEFAULT_COLUMN_SIZE`; columns without a widget are dropped on save (`prepareColumns`), so an "empty" default column cannot be stored either.

## Acceptance Criteria

- [ ] If setting `table-view` don't exist, add default with
- [ ] Title of submission
- [ ] Title of template
- [ ] Created at of submission
- [ ] The person who created submission

## Solutions

- [ ]
- [ ]
- [ ]
