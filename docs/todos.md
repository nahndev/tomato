# Todos

A todo belongs to exactly one department: a title, an optional start time and a completed time. It is created fast from one line of text whose date/time words are detected (ported from the `lime` todo feature). There is no assignee yet.

## Model

| Table   | Content                                                                                                                                                      |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `todos` | `department_id` (FK, cascade on delete), `title` (1–500 chars, trimmed), `start_at` (nullable), `completed_at` (nullable, set when completed); index on `(department_id, start_at)` |

## API

| Method | Path                                   | Notes                                                                                                                    |
| ------ | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| GET    | `/departments/:departmentId/todos`     | `Todo[]`; `?from&to` keeps todos started, created or completed in `[from, to)` plus every open todo; sorted by `start_at` (none last), then `created_at` |
| POST   | `/departments/:departmentId/todos`     | `{ title, startAt? }`                                                                                                    |
| PATCH  | `/departments/:departmentId/todos/:id` | `{ isCompleted }` (sets or clears `completed_at`)                                                                        |
| DELETE | `/departments/:departmentId/todos/:id` | `204`                                                                                                                    |

Validation errors or `to` not after `from` → `400 VALIDATION_FAILED`; unknown department or todo → `404 NOT_FOUND`.

## Web

- `modules/todo`, linked from the `Todo` group of the department sidebar:
  - `/system/departments/{slug}/todos/daily` (`TodoDaily`): quick add + today's todos. The open todo with the earliest start is highlighted as current; other started open todos are delayed (red). The page refreshes itself when a start time passes and at midnight (`useNow`).
  - `/system/departments/{slug}/todos/history` (`TodoHistory`): todos of a week (Monday–Sunday), with previous / next / this week.
- Each row is a fixed grid `[checkbox | start | title | delete]`; completed todos are listed in their own section.
- The title input is a single-line Lexical editor (`components/todo-title-editor/`) that highlights the detected time info (`TimeTokenNode`); `Enter` submits.
- `utils/parse-todo-title.ts` detects, then removes from the title:
  - a date `dd/mm`, `dd-mm`, `dd/mm/yy(yy)`; a time `12:20`, `3pm`, `9:05am`; an optional connector before them (`at`, `on`, `by`);
  - the words `today`, `tomorrow`, `yesterday`, `now` (whole words only).
  - Without an explicit time the current time is used; invalid dates/times are ignored; a title made only of time info is kept as is.
