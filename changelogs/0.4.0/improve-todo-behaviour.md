# Improve the todo with more behaviour

## Currently

- Page: `TodoPage` (module `todo`) on `/todos` and `/system/departments/[slug]/todos`; sidebar `Everyone` + one item per user, selection kept in `?user=<id>`. It loads today's todos of every user once (plus every open todo) and refreshes when a deadline passes and at midnight (`useNow`).
- A todo (`Todo`) only has `raw`, `title`, `deadlineAt` (nullable), `completedAt` (nullable) and its owner; there is no description, priority, tag, assignee other than the owner, recurrence, reminder or manual order. Lists are sorted by `deadline_at` (none last), then `created_at`.
- Creating: only the current user, for themself, through the quick add of their board (`TodoQuickAdd`, Lexical `TodoTitleEditor`, `Enter` saves, date/time words parsed by `@tomato/time-parser`). It is reached by selecting oneself, the `N` shortcut or the `Add a todo` link of the member row; the header `New todo` button was removed (`TODO_NEW_SHORTCUT` is still documented as its shortcut in `todo.constants.ts`).
- Row actions (`TodoItem`), owner only; other users' rows are read-only (disabled checkbox, no menu):
  - Checkbox: complete / reopen (`setCompleted`).
  - `…` menu (on hover, always on overdue rows and touch screens): `Edit` (in place with `TodoItemEditor`, open todos only, `Enter` / blur saves, `Esc` cancels) and `Delete` (`ConfirmDialog`, "This action cannot be undone"). No double click, keyboard shortcut or swipe on a row; the `edit-todo-item-on-double-click` ticket describes a double click that the row does not handle.
  - No undo after completing or deleting, no bulk action, no drag and drop, no move to another day other than editing the time words.
- Status of an open todo: overdue (`isOverdue`: past its deadline → muted row, danger border, `n min late`), pending (`isPending`: due later today → spinner before the deadline), otherwise only the relative deadline (`Today 09:30`, `Tomorrow`, `No deadline`).
- Board sections (`groupBySection`): `Overdue`, `Today` (due today or without deadline), `Upcoming` (from tomorrow); then the history (`TodoHistory`, completed todos by day, infinite scroll).
- Feedback: mutations are wrapped in `withErrorToast` (error toast only); success shows nothing, the list just refetches (`useTodoMutations` invalidates every todo query of the department), no optimistic update.
- Notifications: none; the `Everyone` board and the sidebar counts are the only way to see others' progress, and the page does not update in realtime when another user changes a todo.

## Acceptance Criteria

- [ ] For todo-item, remove context menu
- [ ] Add delete icon for delete on todo-item (without context menu)
- [ ] Support double click to edit (without context menu)
- [ ] Support weekdays (monday, tuesday, ...)

## Solutions

- [ ]
- [ ]
- [ ]
