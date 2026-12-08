# Support labels with the # symbol on todo items

## Currently

- A todo (`Todo`, Prisma model in `apps/api/prisma/schema.prisma`) only stores `raw` (the line as typed), `title`, `deadlineAt`, `completedAt` and its owner; there is no label/tag column or relation, so todos cannot be categorized or filtered.
- Typing: `TodoQuickAdd` and `TodoItemEditor` use the Lexical `TodoTitleEditor`; `TimeTokenPlugin` / `time-token-sync` only highlight date/time words (`TimeTokenNode`, from `findTimeTokens` of `@tomato/time-parser`). A word like `#design` is plain text with no highlight and no suggestion of existing labels.
- Parsing: `toTodoDraft` / `parseTodoTitle` (`utils/parse-todo-title.ts`) only extract the deadline with `parseTimeText`; any `#word` stays inside `title` as is.
- Display: `TodoItem` shows `title` as one truncated `Typography` and a second line with the late/pending status and the deadline (or `Done at …`); there is no chip or color for a label.
- Lists: board sections (`groupBySection`), the history (`TodoHistory`) and the sidebar counts have no label filter or grouping; the API todo queries only filter by owner and date range.

## Acceptance Criteria

- [ ]
- [ ]
- [ ]

## Solutions

- [ ]
- [ ]
- [ ]
