# Improve drag and drop of the board editor

## Currently

- The only drag and drop in the board editor (`board-editor`, `/system/boards/[id]/settings/*`) is the column reorder of the table view editor (`TableViewSetting` + `TableColumn`, `components/table-view`); the templates and agenda view settings have none.
- Reorder uses `@dnd-kit/react` (`DragDropProvider`, `useSortable` with `collisionDetector: pointerIntersection` from `@dnd-kit/collision`), started only from the grip button in the column header (`handleRef`); the default `OptimisticSortingPlugin` moves the columns in the DOM while dragging.
- While dragging:
  - the column stays in its slot as a placeholder (dashed `outline-primary/50`, `bg-primary/5`, its content hidden with `*:invisible`) and slides to the new position;
  - a fixed `w-56` card follows the pointer (`DragOverlay`, `ColumnDragPreview`: grip, label or "Untitled column", widget count), `dropAnimation={null}`, so on drop the card disappears instantly instead of settling into the slot.
- The drop target is the column under the pointer: columns are sized in proportion to their width (`getColumnSizeStyle`), so with one wide and one narrow column the placeholder jumps as soon as the pointer crosses a column edge, and the order changes by a whole wide column at once.
- On drop, `handleDragEnd` takes the sortable's own `index` (`isSortable(source)`) and reorders the state with `moveColumn`; a canceled drag (Escape) is ignored. Each reorder triggers the auto save (`AUTO_SAVE_DELAY_MS`).
- The row backgrounds and lines are drawn under the columns (`TableBackground`) and the template names / actions over them (`TemplateRows`, `pointer-events-none`), so they stay in place while a column moves.
- Rough edges seen while testing:
  - before the overlay and the pointer collision, the dragged column lost its width and floated over the table, and a screenshot during a drag showed a column with a widget select that seemed to belong to the other column (not reproduced since; possibly the optimistic sorting moving DOM nodes while React re-renders);
  - the grip is the only drag handle, `size 32px` high and `20px` wide, with no hover hint on the header that the column can be moved;
  - no auto scroll is needed today (the editor is 100% wide, no horizontal scroll), but many columns get narrow (`min-w-0`) and their header input / grip become cramped;
  - no keyboard reorder is wired explicitly (only what `@dnd-kit/react`'s default `KeyboardSensor` gives on the grip), and nothing announces the new position;
  - the column resize handle (`ResizeHandle`, absolute on the right edge, `z-20`) sits next to the grip of the following column, so the two can be grabbed by mistake.
- Nothing covers the drag and drop in tests: `moveColumn` and `resizeColumnPair` have unit specs (`utils/column.spec.ts`), the components have none.

## Acceptance Criteria

- [x] Dragging a column does not move any column: the dragged column only gets a highlighted (dashed) outline and keeps its place and content
- [x] A small card follows the pointer (label, widget count) while dragging
- [x] The drop place is a vertical line on the edge between two columns (or before the first / after the last), with an arrow pointing down at it
- [x] The drop place follows the pointer: left half of a column → before it, right half → after it; no line on the two edges of the dragged column itself (dropping there changes nothing)
- [x] Dropping on the line moves the column there; dropping with no line, outside the table or with Escape changes nothing
- [x] The new order is saved automatically, like any other change

## Solutions

- [x] Keep `@dnd-kit/react` (already used by the template editor, the options field and the canvas) instead of adding `@atlaskit/pragmatic-drag-and-drop`: one drag and drop library, no Atlaskit styling, pointer events (touch friendly); the closest-edge logic it would bring is a few lines
- [x] Replace `useSortable` (it always moves the items, `OptimisticSortingPlugin`) with `useDraggable` on the grip (the grip is the draggable element, `DragOverlay` draws the card); no droppable or collision detector: the drop slot (`0..columns.length`) is the number of columns whose center is left of the pointer (`onDragMove`, `operation.position.current`, columns measured with `getBoundingClientRect`), `null` outside the table or on the edges of the dragged column; drop `@dnd-kit/collision`
- [x] Draw the indicator in the table (`absolute`, `left` = the edge of that slot, primary line + `ArrowDownIcon` badge at the top), over the columns and under nothing interactive (`pointer-events-none`)
- [x] `getDropSlot(centers, x, sourceIndex)` and `moveColumn(columns, id, slot)` (an edge, not an index), with their specs; `onDragEnd` computes the slot again from the final pointer position (no stale state), moves only when not canceled and a slot is set, then clears it
- [x] Risk: `@dnd-kit/react` is still 0.x, its API may change between versions (already true for the whole project)
