# Support a todo list for each user in a department

## Currently

- A department has one shared todo list. `Todo` (`apps/api/prisma/schema.prisma`, table `todos`) belongs to a department only: `departmentId` (cascade from `departments`), `raw`, `title`, `startAt`, `completedAt`. It has no `userId` / `ownerId` and no relation to `User`. Its indexes are `(department_id, start_at)` and `(department_id, completed_at)`.
- The api (`TodosModule`, `departments/:departmentId/todos`) is scoped by department only: `GET /`, `GET /history`, `POST /`, `PATCH /:id`, `DELETE /:id`. Nothing there reads the logged-in user. `SessionAuthGuard` is the global guard and `@CurrentUser()` exists (used by `auth.controller.ts` `me`), but todos use neither.
- On the web, `TodoPage` (`modules/todo`) only takes `departmentId`. `TodoDaily` (quick add and today's todos) and `TodoHistory` (completed todos, infinite scroll) load and change the whole department's todos. The `Todo` type in `todo.types.ts` has no user field.
- There are two routes, and both show the same shared list:
  - `/todos` (fast menu): `TodoPage departmentId={user.departmentId}` from `useSession`.
  - `/system/departments/[slug]/todos`: `TodoPage departmentId={slug}`.
- So every user in a department sees, completes and deletes the same todos. A user cannot keep their own list, and nobody can see who added a todo or view one colleague's todos. The `make-department-todo` ticket left assignee and permissions out of scope.
- `Document` is the closest example of a department item that records who created it: `departmentId` + `ownerId` (a plain column, no relation to `User`).

## Acceptance Criteria

- [x] Page /todo show list all users in company
- [x] The first page is board all current task of all users
- [x] The second page is current user (if same department)
- [x] Show all task by user (which selected) instead only a user

## Solutions

- [x] Add user for task entity: `Todo.ownerId` (`owner_id`, FK to `users`, cascade on delete, index `owner_id`), set to the session user on `POST` (`403` when they are not a member of the department). Migration `20261208040000_add_todos_owner` gives existing todos to the oldest user of their department and drops those of departments without users.
- [ ] Add decorator for endpoint for only owner (should with prefix, i will expand into list decorator for permission of endpoint): postponed, to be handled later; the api does not check the owner on `PATCH` / `DELETE` yet (the web shows other users' todos read-only).
- [x] Api: `GET /todos` and `GET /todos/history` take an optional `?ownerId` (every user's todos without it).
- [x] Web: `TodoPage` shows tabs over the users of the department (`useAllUsers(departmentId)`, so on `/todos` the user's own department): `Everyone` first and open by default, a board (`TodoTeamBoard`) with one card per user of today's todos (`TodoUserCard`, one request grouped by `groupByOwner`). Then the current user, marked `(you)`, only when they belong to the department, then the others by name (`orderTodoUsers`). A user tab shows that user's today and history (`ownerId` on `useTodos` / `useTodoHistory` and their keys).
- [x] Only the owner can change: quick add only on their own tab; other users' rows are read-only (the handlers of `TodoBoard` / `TodoList` / `TodoItem` became optional, `withErrorToast` shared).
- [x] Docs: `docs/todos.md`.
