# Todos

A todo belongs to exactly one department and one user of it, its owner: a title, an optional deadline and a completed time. It is created fast from one line of text whose date/time words are detected (ported from the `lime` todo feature). Every user of the department can see every todo. The web lets only the owner change or delete it; the api does not check it yet (permissions are left for later).

## Model

| Table   | Content                                                                                                                                                      |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `todos` | `department_id` (FK, cascade on delete), `owner_id` (FK to `users`, cascade on delete; the creator), `raw` (the line as typed, 1–500 chars), `title` (`raw` without its time info, 1–500 chars, trimmed), `deadline_at` (nullable), `completed_at` (nullable, set when completed); indexes on `(department_id, deadline_at)`, `(department_id, completed_at)` and `owner_id`; todos made before owners existed went to the oldest user of their department (migration `20261208040000_add_todos_owner`) |

## API

| Method | Path                                   | Notes                                                                                                                    |
| ------ | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| GET    | `/departments/:departmentId/todos`     | `Todo[]` of every user, or of `?ownerId`; `?from&to` keeps todos due, created or completed in `[from, to)` plus every open todo; sorted by `deadline_at` (none last), then `created_at` |
| GET    | `/departments/:departmentId/todos/history` | paginated `Todo[]` (of every user, or of `?ownerId`) completed before `?before` (required), latest completion first |
| POST   | `/departments/:departmentId/todos`     | `{ raw, title, deadlineAt? }`; owned by the current user, who must belong to the department (else `403`)                                                                                                  |
| PATCH  | `/departments/:departmentId/todos/:id` | `{ isCompleted?, raw?, title?, deadlineAt? }`: `isCompleted` sets or clears `completed_at`; `deadlineAt: null` clears it; editing `raw` / `title` / `deadlineAt` of a todo that stays completed → `409`                                                                        |
| DELETE | `/departments/:departmentId/todos/:id` | `204`                                                                                                                  |

Validation errors or `to` not after `from` → `400 VALIDATION_FAILED`; unknown department or todo → `404 NOT_FOUND`; creating in another department than the user's → `403 FORBIDDEN`; editing a completed todo → `409 CONFLICT`.

## Web

- `modules/todo`: `/system/departments/{slug}/todos` and `/todos` (the user's own department) render `TodoPage`, linked from the department sidebar and the fast menu (`Todos`). The page loads today's todos of every user once (no `ownerId`; the api adds every open todo) and splits them by owner (`groupByOwner`); a user's board and the `Everyone` board read from that one query.
- Header (`TodoHeader`): `Today`, the date, the member count and the overdue count. The shortcut `N` (ignored while typing) selects the current user in the sidebar with the quick add focused; it does nothing when the user is not in the department.
- Sidebar (`TodoSidebar`) on the left of the header and the selected board (above it on a narrow screen), over the users of the department (`useAllUsers(departmentId)`); the selected item is kept in `?user=<id>` (`nuqs`, pushed to the history; left out for `Everyone`, the default, and an unknown id falls back to it):
  - `Everyone` (`TodoTeamBoard`), with the member count: one row per user (`TodoMemberRow`): avatar, name, `+n more today`, the todo to work on now (the earliest open one, `summarizeTodos`) with `n min late` / `Due HH:mm`, `done of total`, a progress ring and a button that selects the user. The current user with nothing due gets an `Add a todo` link.
  - Then the `Users` group, a submenu of every user with their avatar and count of open todos for today (red when one is overdue): the current user first, marked `(you)` on the board, when they belong to the department (`orderTodoUsers`), then the others by name.
- When a user is selected:
  - Board (`TodoUserBoard`): open todos in sections `Overdue` (past its deadline, `isOverdue`), `Today` (due today or without deadline) and `Upcoming` (due from tomorrow) (`groupBySection`), then the quick add (`+`, `Enter to save`, with the parsed deadline shown before the hint) when the current user is selected. Each row shows the title and below it `n min late` and the deadline (or `No deadline`), or `Done at HH:mm` in the history. A pending todo (open, due later today, `isPending`) shows a spinner before its deadline. Rows hover with `bg-soft`, like the sidebar items.
  - History (`TodoHistory`): completed todos grouped by completion day, latest first. Today's come from the page query (`findDoneToday`), the older ones from the history api. Infinite scroll: `useInfiniteQuery` over `/todos/history` (20 per page, `?ownerId`), the next page is fetched when the end of the list is in view (`react-intersection-observer`).
  - The page refreshes itself when a deadline passes and at midnight (`useNow`); the relative texts (`2 min late`, `Today 09:30`, `Yesterday`) come from `@tomato/use-relative-time` hooks, which refresh themselves.
  - Completing, reopening or deleting a todo refetches both (`useTodoMutations` invalidates every todo query of the department), so a reopened todo moves back to the board.
- Only the current user's todos can be added, completed, edited or deleted; other users' rows are read-only (disabled checkbox, no menu): the handlers are left out of `TodoUserBoard` / `TodoSection` / `TodoItem`.
- A row has no menu: double clicking the title of an open todo edits it, and a delete button (always shown on overdue rows and touch screens, on hover otherwise) deletes it after a confirmation. Edit happens in place (`TodoItemEditor`): the title editor shows `raw` with its time info highlighted. `Enter` or blur saves (re-parsed by `toTodoDraft`, relative to the todo's creation time so `tomorrow` / `now` keep their meaning), `Esc` cancels; an unchanged line is not sent. Completed todos can only be reopened or deleted.
- The title input is a single-line Lexical editor (`components/todo-title-editor/`) that highlights the detected time info (`TimeTokenNode`, ranges from `findTimeTokens` of `@tomato/time-parser`); `Enter` submits.
- `utils/parse-todo-title.ts` reads the deadline with `parseTimeText` (`@tomato/time-parser`) and removes the time info from the title:
  - a date `dd/mm`, `dd-mm`, `dd/mm/yy(yy)`; a time `12:20`, `3pm`, `9:05am`; an optional connector before them (`at`, `on`, `by`);
  - the words `today`, `tomorrow`, `yesterday`, `now` and the weekdays `monday` … `sunday` (whole words only, the next one from today, today included; optional connector before them), each with an optional offset right after it: `+` / `-`, a number and a unit `m` / `min(s)` / `minute(s)`, `h` / `hr(s)` / `hour(s)`, `d` / `day(s)`, `w` / `week(s)` (`Now + 2d`, `Now + 2 day`, `Yesterday - 8h`), applied after the time.
  - Without an explicit time the current time is used; invalid dates/times are ignored; a title made only of time info is kept as is (todo rule, the package returns an empty text).
