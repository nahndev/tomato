# Support adding a new column when hovering a column divider

## Currently

- In the table view editor (`/system/boards/[id]/settings/table`, `TableViewSetting` + `TableColumn`, module `board-editor`), a column can only be added with the `Add column` button in the section header (or in the empty state). `handleAdd` always appends `createColumn()` (empty label, no widget, `DEFAULT_COLUMN_SIZE` `{ width: 300 }`) at the end, so a column meant to sit between two others has to be added last and then dragged into place.
- There are no visible vertical dividers between columns: the column borders were removed, the row backgrounds and horizontal lines are drawn under the columns (`TableBackground`), the template names and actions over them (`TemplateRows`).
- The only thing living on the edge between two columns is the resize handle (`ResizeHandle` in `table-column.tsx`): a `12px` wide hit area (`absolute inset-y-0 -right-1.5 z-20`, `cursor-col-resize`) on the right edge of every column but the last (`isResizable`), showing a `2px` primary line on hover / focus / drag. Dragging it moves width between the two neighbours (`resizeColumnPair`); arrow keys move it by `COLUMN_RESIZE_KEY_STEP`.
- The same edges are used by the column drag and drop: while a column is dragged, a primary line with an arrow badge above the table (`DropIndicator`) marks the edge it will drop on (`getDropSlot`, slots `0..columns.length`).
- Columns share the editor width in proportion to their `width` (`getColumnSizeStyle`, no horizontal scroll), so inserting a column narrows all the others; a new column takes `300` against the px widths saved by the last resize.
- Every change (including a new column) goes through the auto save (`AUTO_SAVE_DELAY_MS`); a column without any widget is dropped by `prepareColumns` when saving, so an added but unused column is not saved and disappears on the next visit.

## Acceptance Criteria

- [x] Hovering the divider between two columns (or focusing its resize handle) shows a `+` button just above the table, on that divider
- [x] The same `+` on the table edges, before the first and after the last column (hover only, no resize there)
- [x] Clicking it inserts an empty column right there (between those two columns) and focuses its label
- [x] The button disappears when the pointer leaves the divider and the button; it does not start a resize, and resizing / dragging still work as before
- [x] `Add column` keeps adding at the end, and also focuses the new label
- [x] The new column is saved automatically once it has a widget and a label, like any other column

## Solutions

- [x] The `+` lives in `ResizeHandle` (`group/resize`), absolutely above the table (`bottom-full`, a `h-7` hover bridge so moving from the divider to the button keeps it visible), `opacity-0` until `group-hover` / `group-focus-within`; its `pointerdown` stops propagation so it never starts a resize
- [x] The table box stops clipping (`overflow-hidden` moves to `TableBackground`, `rounded-[inherit]`), so the button is not cut off; the space above the table (`mt-3`, already used by the drop arrow) holds it
- [x] `TableViewSetting.insertColumn(index)` inserts `createColumn()` at `index` (the divider after column `i` → `i + 1`, `Add column` → the end); the id of the column just added is kept to `autoFocus` its label input
- [x] Edges: `EdgeInsert` (left on the first column, right on the last) shares `DividerContent` (hover line + `+`) with `ResizeHandle`; both are a `group/divider`
