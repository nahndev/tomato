# Make the todo feature for the department

## Currently

- The department workspace `/system/departments/[slug]` (module `department-workspace`) has only four sections in `DEPARTMENT_SECTIONS` / `DepartmentSection`: `Users`, `Documents`, `Roles`, `Permissions`; `/system/departments/[slug]` redirects to the first one. There is no todo section and no `/system/departments/[slug]/todos` route.
- A department owns `users`, `roles` and `documents` (`Department` in `apps/api/prisma/schema.prisma`, each child cascades on `departmentId`); there is no todo model or `todos` table, and no `todos` module in `apps/api/src/modules` or `apps/web/src/modules`.
- `Document` is the closest department-scoped feature: `departmentId` + `ownerId` (no relation to `User`), `@@index([departmentId])`, listed by `DocumentList departmentId={slug}` on the `documents` page.
- The only task-like feature is the board task view (`board-task`, `Board.taskSetting`), which lists `Submission`s by mapped widgets (`type`, `title`, `status`, `assignee`) and conditions; it is per board, not per department, and its tasks are form submissions, not standalone todos.
- So a department has no way to track simple todos (title, done state, assignee among its users, due date).

## Acceptance Criteria

- [x] Copy todo feature by https://github.com/nahndev/lime
- [x] Replace and using share component from tomato project
- [x] Fix codestyle, format, strategy, ui, theme, classes, tailwind same with tomato project

## Solutions

- [x] Api: `Todo` model (`todos` table, cascade from `departments`, index `(department_id, start_at)`, migration `20261208000000_add_todos`); `TodosModule` with `GET/POST /departments/:departmentId/todos`, `PATCH/DELETE /departments/:departmentId/todos/:id`, laid out like `documents` (department checked through `DepartmentsService`, repository scoped by `departmentId`, Nest exceptions mapped to error codes). Lime's `Task` is renamed `Todo` so it does not clash with the board task view.
- [x] Web: module `todo` (`TodoDaily`, `TodoHistory`) on `/system/departments/[slug]/todos/daily` and `/todos/history`, linked from a new `Todo` group in `DEPARTMENT_SECTIONS`.
- [x] Shared components replace lime's own markup: `Button`, `Checkbox`, `ConfirmDialog` (delete), `DataState` (loading/error/empty), `Typography`, `toast`/`Toaster` from `@tomato/ui`; colors use theme tokens (`soft`, `danger`, `muted-foreground`, `card`, `shadow-card`), the title editor uses the `Input` classes.
- [x] Tomato conventions: `lib/` → `utils/` with `*.spec.ts`, `todo.keys.ts` / `todo.schemas.ts` (zod) / `todo.constants.ts`, function services on `apiClient`, double quotes; `useNow` rewritten without `usehooks-ts` (not a tomato dependency); Lexical stays on tomato's `0.52`.
- [x] Docs: `docs/todos.md`, `docs/departments.md`.
- [ ] Not covered (as in lime): assignee, editing a todo, recurring todos, permissions.
