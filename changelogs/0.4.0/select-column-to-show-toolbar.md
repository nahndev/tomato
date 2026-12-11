# Remove the column delete button, select a column to act on it from a toolbar

## Currently

- In the table view editor (`/system/boards/[id]/settings/table`, `TableViewSetting` + `TableColumn`, module `board-editor`), every column header (`h-16`) holds three things in a row: the drag grip (`GripVerticalIcon`, `useDraggable`), the label `Input`, and a ghost `XIcon` button (`aria-label="Remove column"`) that calls `onRemove(column.id)`.
- The remove button is always visible on every column, takes width from the label input in narrow columns, and deletes the column at once: no confirmation, no undo other than `Revert` (which resets all columns to `initialColumns`), and the auto save (`AUTO_SAVE_DELAY_MS`) persists the deletion shortly after.
- A column has no notion of being selected: clicking inside it only focuses the label input or opens a `WidgetSelect`; there is no visual state for "the current column" and nothing reacts to it.
- The only per-column actions are spread over the column itself: drag (grip), resize (`ResizeHandle` on the right edge), insert (the `+` above the divider, see `add-column-from-divider.md`) and remove (`XIcon`). The section header (`ViewSettingSection` `actions`) only has table-wide actions: `SaveStatus`, `Revert`, `Add column`.
- Elsewhere in the app, actions on a selected item already go through a toolbar: the template editor selects a widget (`widget-selection-provider`, `useSelectedWidget` / `useSelectWidget`) and shows its actions/properties in the toolbar panel (`components/toolbar`), and the Lexical text widget uses a floating toolbar for the current selection (`floating-toolbar-plugin.tsx`).

## Acceptance Criteria

- [x] Support select column behaviors
- [x] When select a column, open toolbar
- [x] Toolbar include remove button

## Solutions

- [x] `TableViewSetting` keeps `selectedId`; a column selects itself on `pointerdown` / `focus` (so tabbing in, opening its widget select or a newly inserted column with its auto-focused label all select it) and shows a solid primary outline; the inline `XIcon` button is removed, giving the label input the full header width
- [x] The selection clears on a `pointerdown` outside the table (a document listener, skipped when the table's `onPointerDownCapture` saw the event, so clicks in the portalled widget select still count as inside) or on `Escape` inside the table; resizing (`ResizeHandle` stops propagation) and the `+` insert never change it
- [x] `ColumnToolbar` (`role="toolbar"`) floats centred above the selected column (`bottom-full`, hidden while dragging) with the column label and `Remove column` (`Trash2Icon`), which also clears the selection; the table margin grows from `mt-3` to `mt-8` to hold it
