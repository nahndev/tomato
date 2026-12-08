# Merge the todo history into the daily page

## Currently

- The department sidebar (`DEPARTMENT_SECTIONS`, module `department-workspace`) has a `Todo` group with two items: `Daily` (`/system/departments/[slug]/todos/daily`, `ListTodoIcon`) and `History` (`/todos/history`, `HistoryIcon`); `DepartmentSection` has `TODO_DAILY` and `TODO_HISTORY`. There is no `/todos` page.
- Both pages belong to module `todo` and are exported separately from `index.ts`:
  - `TodoDaily`: `TodoQuickAdd` (Lexical title editor + `Add todo`) and today's todos (`useTodos` over `[today, tomorrow)`), with current/delayed highlights (`useTodoHighlights`, refreshed by `useNow`).
  - `TodoHistory`: a week bar (previous / `formatWeek` / next / `This week`) and the todos of that week (`[weekStart, weekStart + 7 days)`), without quick add and with `NO_HIGHLIGHTS`.
- Both render the same `TodoBoard` (`To do` / `Completed` sections of `TodoItem` rows `[checkbox | start | title | delete]`) and each mounts its own `Toaster`; only the range, the quick add and the highlights differ.
- The api already serves any range: `GET /departments/:departmentId/todos?from&to` keeps todos started, created or completed in the range plus every open todo.
- So seeing past or upcoming todos means leaving the page where todos are added, and the two pages repeat the same layout.

## Acceptance Criteria

- [x] Merge daily and todo into one page
- [x] Page include 2 Accordion for daily and history
- [x] Default daily open and histories is close
- [x] When click on histories, it open then daily must close
- [x] daily show early to later, history show nearly date to older

## Solutions

- [x] Accordion dropped (and removed from `@tomato/ui` again): one page `/system/departments/[slug]/todos` (`TodoPage`) with today's todos on top, without a `Daily` title, and the history below, shown by default.
- [x] History = todos completed before today, so nothing repeats today's list (which already keeps every open todo). Api: `GET /departments/:departmentId/todos/history?before&page&pageSize` (paginated, `completed_at` desc, `id` asc), index `(department_id, completed_at)` (migration `20261208010000_add_todos_completed_at_index`).
- [x] Infinite scroll: `useInfiniteQuery` (`useTodoHistory`, 20 per page) + `react-intersection-observer` (`useInView` on a sentinel after the list); rows grouped by completion day (`groupByCompletedDay`, `formatDay`).
- [x] Order: today keeps the api order (start asc, none last, then created asc); history is latest completion first.
- [x] `useTodoMutations` shared by both lists; one route, the sidebar `Todo` group becomes a `Todos` item in `Menu`. Week navigation (`startOfWeek`, `formatWeek`, …) and `sortTodosByLatest` removed.
- [x] Docs: `docs/todos.md`, `docs/departments.md`.
