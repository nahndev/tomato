# Edit a todo item on double click

## Currently

- The todos page (`/system/departments/[slug]/todos`, `TodoPage` in module `todo`) lists today's todos (`TodoDaily` → `TodoBoard` → `TodoList`) and the history (`TodoHistory`, completed todos before today, grouped by day). Every row is a `TodoItem`: a fixed grid `[checkbox | start | title | delete]`.
- A row is read-only: the start (`formatStartAt`) and the title are plain `Typography`; the only actions are the checkbox (complete / reopen) and the delete button (`ConfirmDialog`). Double clicking a row does nothing.
- A todo is created only through `TodoQuickAdd`: one line typed in `TodoTitleEditor` (Lexical, single line, `TimeTokenNode` highlights the detected date/time words, `Enter` submits), parsed by `parseTodoTitle` into `{ title, startAt }`.
- The api cannot change a todo's title or start: `PATCH /departments/:departmentId/todos/:id` takes only `{ isCompleted }` (`UpdateTodoDto`), and `TodosService.update` / `TodosRepository.update` only set `completedAt`. On the web, `useTodoMutations` has `add`, `setCompleted` and `remove`, no edit.
- So a typo in a title or a wrong time can only be fixed by deleting the todo and adding it again.

## Acceptance Criteria

- [x] When double click on task -> open edit mode
- [x] Edit-mode show raw-text (text before parse into deadline and title)
- [ ]

## Solutions

- [x] Add raw for todo task: column `raw` (migration `20261208020000_add_todos_raw`, existing rows backfilled with their `title`); `POST` takes `{ raw, title, startAt? }`, built on the web by `toTodoDraft` (raw line + `parseTodoTitle`).
- [x] `PATCH /departments/:departmentId/todos/:id` becomes partial: `{ isCompleted?, raw?, title?, startAt? }` (`startAt: null` clears it). Editing a todo that stays completed → `409 CONFLICT` (`TodosService.update`), so only open todos can be edited.
- [x] Web: `TodoItem` switches to `TodoItemEditor` on double click (open todos only, not on the checkbox or delete button); it reuses `TodoTitleEditor` (new `initialValue`, `className`, `onCancel` on `Esc`, `onBlur`) so the time info of `raw` is highlighted. `Enter` / blur save (only when the line changed), `Esc` cancels; `useTodoMutations.edit`, errors as a toast.
- [x] The raw line is re-parsed relative to the todo's creation time, so fixing a typo in "Call client tomorrow 9:00" a day later does not move it.
- [x] Docs: `docs/todos.md`.
