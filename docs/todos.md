# Todos

A todo belongs to exactly one department: a title, an optional start time and a completed time. It is created fast from one line of text whose date/time words are detected (ported from the `lime` todo feature). There is no assignee yet.

## Model

| Table   | Content                                                                                                                                                      |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `todos` | `department_id` (FK, cascade on delete), `title` (1–500 chars, trimmed), `start_at` (nullable), `completed_at` (nullable, set when completed); indexes on `(department_id, start_at)` and `(department_id, completed_at)` |

## API

| Method | Path                                   | Notes                                                                                                                    |
| ------ | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| GET    | `/departments/:departmentId/todos`     | `Todo[]`; `?from&to` keeps todos started, created or completed in `[from, to)` plus every open todo; sorted by `start_at` (none last), then `created_at` |
| GET    | `/departments/:departmentId/todos/history` | paginated `Todo[]` completed before `?before` (required), latest completion first |
| POST   | `/departments/:departmentId/todos`     | `{ title, startAt? }`                                                                                                    |
| PATCH  | `/departments/:departmentId/todos/:id` | `{ isCompleted }` (sets or clears `completed_at`)                                                                        |
| DELETE | `/departments/:departmentId/todos/:id` | `204`                                                                                                                    |

Validation errors or `to` not after `from` → `400 VALIDATION_FAILED`; unknown department or todo → `404 NOT_FOUND`.

## Web

- `modules/todo`: `/system/departments/{slug}/todos` (`TodoPage`), linked from the department sidebar (`Todos`). One page, no sections to open:
  - Today (`TodoDaily`): quick add + today's todos and every open todo, earliest start first (the api order). The open todo with the earliest start is highlighted as current; other started open todos are delayed (red). It refreshes itself when a start time passes and at midnight (`useNow`).
  - History (`TodoHistory`): todos completed before today, grouped by completion day, latest first. Infinite scroll: `useInfiniteQuery` over `/todos/history` (20 per page), the next page is fetched when the end of the list is in view (`react-intersection-observer`).
  - Completing, reopening or deleting a todo refetches both (`useTodoMutations` invalidates every todo query of the department), so a reopened todo moves back to today.
- Each row is a fixed grid `[checkbox | start | title | delete]`; completed todos are listed in their own section.
- The title input is a single-line Lexical editor (`components/todo-title-editor/`) that highlights the detected time info (`TimeTokenNode`); `Enter` submits.
- `utils/parse-todo-title.ts` detects, then removes from the title:
  - a date `dd/mm`, `dd-mm`, `dd/mm/yy(yy)`; a time `12:20`, `3pm`, `9:05am`; an optional connector before them (`at`, `on`, `by`);
  - the words `today`, `tomorrow`, `yesterday`, `now` (whole words only).
  - Without an explicit time the current time is used; invalid dates/times are ignored; a title made only of time info is kept as is.
