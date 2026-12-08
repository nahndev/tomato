# Support labels with the # symbol on todo items

## Currently

- A todo (`Todo`, Prisma model in `apps/api/prisma/schema.prisma`) only stores `raw` (the line as typed), `title`, `deadlineAt`, `completedAt` and its owner; there is no label/tag column or relation, so todos cannot be categorized or filtered.
- Typing: `TodoQuickAdd` and `TodoItemEditor` use the Lexical `TodoTitleEditor`; `TimeTokenPlugin` / `time-token-sync` only highlight date/time words (`TimeTokenNode`, from `findTimeTokens` of `@tomato/time-parser`). A word like `#design` is plain text with no highlight and no suggestion of existing labels.
- Parsing: `toTodoDraft` / `parseTodoTitle` (`utils/parse-todo-title.ts`) only extract the deadline with `parseTimeText`; any `#word` stays inside `title` as is.
- Display: `TodoItem` shows `title` as one truncated `Typography` and a second line with the late/pending status and the deadline (or `Done at …`); there is no chip or color for a label.
- Lists: board sections (`groupBySection`), the history (`TodoHistory`) and the sidebar counts have no label filter or grouping; the API todo queries only filter by owner and date range.

## Acceptance Criteria

- [x] Add group menu `tags` with list of tabs of department
- [x] Tag item allow change color and label, without selector
- [x] Below last tag item, show `Add department` with input of color and title
- [x] Detect #.... as label
- [x] Display labels in `todo-item`
- [x] Change color of label in title

## Solutions

- [x] Api: new table `todo_tags` (`department_id`, `name` unique per department, `color`), migration `20261208060000_add_todo_tags`; `GET` / `POST` / `PATCH /departments/:departmentId/todo-tags` (`PATCH` renames or recolors) (`TodoTagsController` / `TodoTagsService` / `TodoTagsRepository` in the todos module), `409` on a duplicate name
- [x] Shared rule: `normalizeTodoTagName` in `@tomato/protocol` (lowercase, no `#`, `[\p{L}\p{N}_-]`, at most `TODO_TAG_NAME_MAX_LENGTH` = 50 from `@tomato/constants`), used by the api DTO and the web detection
- [x] A todo stores no tag: its tags are the `#name` words of `title`, matched by name, so the title text and the tags never drift apart and no todo migration is needed; a tag the department has not created shows neutral
- [x] Detection stays in the app (`utils/find-title-tokens.ts`), `@tomato/time-parser` keeps only the time info: tags are blanked before the time info is read (`#today` is a tag), and `parseTodoTitle` removes only the time info from the title
- [x] Sidebar `Tags` group, items not selectable: color picker per tag (auto saved) and `#name`, renamed in place on double click, then `Add tag` with a color and a name (the ticket's `Add department`)
- [x] `TodoTitleText` shows the tags as colored labels in `TodoItem` and the member row focus; the title editor paints them with their color (`TagTokenNode` + `TagColorPlugin`), the time info keeps its highlight
- [x] Risk: renaming a tag does not rewrite the todo titles, so todos keep `#old` (neutral) until edited
- [x] Not done: filtering the boards by tag, deleting a tag, suggesting tags while typing
