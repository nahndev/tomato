# Support warning/error messages in the data view editor

## Currently

- The data view editor is `DataTableEditor` (`@tomato/ui`, `components/data-table`), used only by the board table view editor (`TableViewSetting`, `board-editor/components/table-view`, `/system/boards/[id]/settings/table`). Its props are `columns`, `groups`, `renderHeader`, `renderGroup`, `renderCell`, `onInsert`, `onChange`: it has no notion of a column, group or cell state (valid / warning / error), so the grid itself (`DataTableEditorColumn`: header `h-16`, group spacer `h-11`, cell `h-16`) never shows a problem; only what the consumer renders inside a slot can.
- Validation happens only in the consumer, on the whole setting at once: `prepareColumns` (`board-editor/utils/column.ts`) returns `null` when any column that has a widget is not `isColumnReady` (no label or no display type), and `SaveStatus` in the section header then shows one line "Every column with a widget needs a label" (`text-danger`, `CircleAlertIcon`) and auto save stops. It does not say which column, nor how many.
- The only per-column signal is `aria-invalid` on the label `Input` of `ColumnLabelHeader` (widget set, label empty), styled by the input only; nothing on the column itself, its header, or the selection outline.
- Cases that are silent today:
  - A column with a label but no widget is dropped on save by `prepareColumns` without any hint; it stays in the editor and disappears from the board.
  - A column whose display type is `null` (its widgets share no display type) blocks saving, but the message only mentions the label.
  - A selected widget that no longer exists in the newest published version: `WidgetSelect` cannot find the option and shows the placeholder ("Choose widget") as if nothing were picked, while the item is still stored and sent.
  - A template not published yet: the cell shows "Not published" as a disabled select, styled like a normal placeholder.
  - Items for a template no longer linked are filtered out by `prepareColumns` without notice.
- Save failures are shown once in the header ("Could not save", `failedKey`), without the reason returned by the api (`BadRequestException` details, e.g. `BoardTableSettings.referencesOnly`).
- The agenda view editor (`AgendaViewSetting`) does not use `DataTableEditor` and reports its validation with a toast ("Every template with agenda widgets needs a start widget").

## Acceptance Criteria

- [ ] Add new props for columns
- [ ] Accept error, waring, info, ... for columns
- [ ] When columns exist them, show icon if top-left
- [ ] When hover icon, show details of them
- [ ] Ex:
  - icon error with message the template ABC missing widget
  - icon info the widget createdAt will remove soon, please update it
  - ....

## Solutions

- [ ]
- [ ]
- [ ]
