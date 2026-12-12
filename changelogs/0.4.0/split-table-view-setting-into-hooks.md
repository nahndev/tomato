# Split the table view setting state into hooks

## Currently

- `TableViewSetting` (board-editor) holds all of the table view editor's state in the component: the initial and draft columns, the id of the column just added, the last saved and last failed keys, and the auto-save effect (`prepareColumns` → wait `AUTO_SAVE_DELAY_MS` → `onSave`).
- The column operations (insert, update, remove, clear one template, revert) and the save status (`isInvalid` / `isFailed` / `isPending`) are inline functions and expressions of the same component, next to its markup, so none of them can be tested without rendering the editor.

## Acceptance Criteria

- [x] The column draft state and its operations live in a hook
- [x] The auto-save and its status live in a hook
- [x] `TableViewSetting` keeps only the markup and the template groups; its behavior is unchanged

## Solutions

- [x] `useTableViewColumns(board)` (`board-editor/hooks/use-table-view-columns.ts`): `columns`, `addedId`, `isReverted`, `setColumns`, `revert`, `insertColumn`, `updateColumn`, `removeColumn`, `clearTemplate`
- [x] `useTableViewAutoSave(board, columns, onSave)` (`board-editor/hooks/use-table-view-auto-save.ts`): saves the prepared columns after `AUTO_SAVE_DELAY_MS`, never retries a key that failed, returns `isInvalid`, `isFailed`, `isPending`
- [x] Specs for both hooks (`renderHook`, fake timers for the auto-save)
