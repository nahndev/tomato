# Todos

A todo belongs to exactly one department and one user of it, its owner: a title, an optional start time and a completed time. It is created fast from one line of text whose date/time words are detected (ported from the `lime` todo feature). Every user of the department can see every todo. The web lets only the owner change or delete it; the api does not check it yet (permissions are left for later).

## Model

| Table   | Content                                                                                                                                                      |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `todos` | `department_id` (FK, cascade on delete), `owner_id` (FK to `users`, cascade on delete; the creator), `raw` (the line as typed, 1–500 chars), `title` (`raw` without its time info, 1–500 chars, trimmed), `start_at` (nullable), `completed_at` (nullable, set when completed); indexes on `(department_id, start_at)`, `(department_id, completed_at)` and `owner_id`; todos made before owners existed went to the oldest user of their department (migration `20261208040000_add_todos_owner`) |

## API

| Method | Path                                   | Notes                                                                                                                    |
| ------ | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| GET    | `/departments/:departmentId/todos`     | `Todo[]` of every user, or of `?ownerId`; `?from&to` keeps todos started, created or completed in `[from, to)` plus every open todo; sorted by `start_at` (none last), then `created_at` |
| GET    | `/departments/:departmentId/todos/history` | paginated `Todo[]` (of every user, or of `?ownerId`) completed before `?before` (required), latest completion first |
| POST   | `/departments/:departmentId/todos`     | `{ raw, title, startAt? }`; owned by the current user, who must belong to the department (else `403`)                                                                                                  |
| PATCH  | `/departments/:departmentId/todos/:id` | `{ isCompleted?, raw?, title?, startAt? }`: `isCompleted` sets or clears `completed_at`; `startAt: null` clears it; editing `raw` / `title` / `startAt` of a todo that stays completed → `409`                                                                        |
| DELETE | `/departments/:departmentId/todos/:id` | `204`                                                                                                                  |

Validation errors or `to` not after `from` → `400 VALIDATION_FAILED`; unknown department or todo → `404 NOT_FOUND`; creating in another department than the user's → `403 FORBIDDEN`; editing a completed todo → `409 CONFLICT`.

## Web

- `modules/todo`: `/system/departments/{slug}/todos` and `/todos` (the user's own department) render `TodoPage`, linked from the department sidebar and the fast menu (`Todos`). Tabs over the users of the department (`useAllUsers(departmentId)`):
  - `Everyone` (default, `TodoTeamBoard`): today's todos of every user, one card per user (`TodoUserCard`: avatar, name, done/total, a button to open their tab) in a wrapping grid. One request without `ownerId`, grouped by `groupByOwner`; highlights per user.
  - Then one tab per user: the current user first, marked `(you)`, when they belong to the department (`orderTodoUsers`), then the others by name. A user tab shows that user's today and history below.
  - Only the current user's todos can be added, completed, edited or deleted (quick add only on their own tab); other users' rows are read-only (disabled checkbox, no delete, no edit): the handlers are left out of `TodoBoard` / `TodoList` / `TodoItem`.
- In a user tab:
  - Today (`TodoDaily`): quick add + today's todos and every open todo, earliest start first (the api order). The open todo with the earliest start is highlighted as current; other started open todos are delayed (red). It refreshes itself when a start time passes and at midnight (`useNow`).
  - History (`TodoHistory`): todos completed before today, grouped by completion day, latest first. Infinite scroll: `useInfiniteQuery` over `/todos/history` (20 per page), the next page is fetched when the end of the list is in view (`react-intersection-observer`).
  - Completing, reopening or deleting a todo refetches both (`useTodoMutations` invalidates every todo query of the department), so a reopened todo moves back to today.
- Each row is a fixed grid `[checkbox | start | title | delete]`; completed todos are listed in their own section.
- Double clicking an open todo (not on its buttons) edits it in place (`TodoItemEditor`): the title editor shows `raw` with its time info highlighted. `Enter` or blur saves (re-parsed by `toTodoDraft`, relative to the todo's creation time so `tomorrow` / `now` keep their meaning), `Esc` cancels; an unchanged line is not sent. Completed todos (and the history) are read-only.
- The title input is a single-line Lexical editor (`components/todo-title-editor/`) that highlights the detected time info (`TimeTokenNode`); `Enter` submits.
- `utils/parse-todo-title.ts` detects, then removes from the title:
  - a date `dd/mm`, `dd-mm`, `dd/mm/yy(yy)`; a time `12:20`, `3pm`, `9:05am`; an optional connector before them (`at`, `on`, `by`);
  - the words `today`, `tomorrow`, `yesterday`, `now` (whole words only).
  - Without an explicit time the current time is used; invalid dates/times are ignored; a title made only of time info is kept as is.
