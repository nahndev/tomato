# Change the todo startAt into deadlineAt

## Currently

- A todo has one optional time, `startAt` (column `start_at`, `DateTime?`), parsed by the web from the typed line (`raw`): a date (`22/12`), a time (`14:00`, `9am`) or a word (`today`, `tomorrow`, `yesterday`, `now`); the word `at` / `on` / `by` before it is dropped from the title.
- Every overdue / late rule reads it as a start time:
  - `isPending` (`apps/web/src/modules/todo/utils/is-pending.ts`): an open todo whose `startAt` is past is overdue.
  - `groupBySection`: overdue → `OVERDUE`, `startAt` from tomorrow on → `UPCOMING`, else (no `startAt` included) → `TODAY`.
  - `summarizeTodos`: today's open todos are those without `startAt` or starting before tomorrow; the focus is the first open one, as the list is sorted by `startAt`.
  - `todo-page.tsx` `getOpenStartTimes`: the open todos' start times, the moments the sections change.
- UI labels speak of a start:
  - `TodoItem`: `useRelativeDayTime(todo.startAt)`, or `No start time`; when overdue, `useLate(todo.startAt)` in danger.
  - `TodoMemberRow` `FocusBadge`: `Starts <time>`, or the late text when overdue.
  - `TodoQuickAdd`: shows the parsed `startAt` before `Enter to save`.
- api (`apps/api/src/modules/todos`):
  - `CreateTodoDto.startAt?: string`, `UpdateTodoDto.startAt?: string | null` (`null` clears it); editing it on a todo that stays completed → `409`.
  - `TodosRepository.findMany`: `?from&to` keeps todos whose `startAt`, `createdAt` or `completedAt` is in range (plus every open todo); sorted by `startAt` (nulls last), then `createdAt`.
  - Index `todos_department_id_start_at_idx` on `(department_id, start_at)` (migration `20261208000000_add_todos`).
- Other places using the name:
  - web: `todo.types.ts` (`Todo`, `TodoDraft`, create/edit payloads), `parse-todo-title.ts` (`ParsedTodoTitle`), `use-todo-mutations.ts`, `todo-fixture.ts`, `parse-todo-title.spec.ts`.
  - api: `todos.service.spec.ts`; the schema doc comment on `raw`.
  - `docs/todos.md`: table columns, `GET` filter/sort, `POST` / `PATCH` bodies.
- No other app (authorize, storage, collab, copilot) reads the `todos` table.

## Acceptance Criteria

- [x] Change database record
- [x] Change all functions, class, variable, ...
- [x] Change all docs, ....

## Solutions

- [x] Migration `20261208050000_rename_todos_start_at_to_deadline_at`: rename the column `start_at` → `deadline_at` and its index (no data loss); Prisma field `deadlineAt`
- [x] api: `deadlineAt` in the DTOs, service, repository filter/sort, Swagger descriptions and specs
- [x] web: `deadlineAt` in types, parser, mutations and utils; `getOpenStartTimes` → `getOpenDeadlines`; labels `No start time` → `No deadline`, `Starts HH:mm` → `Due HH:mm`
- [x] `docs/todos.md`: column, endpoints, sections and labels speak of a deadline
