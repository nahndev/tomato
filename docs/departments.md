# Departments

A department is a named organisation node.

## Model

| Table         | Content                          |
| ------------- | -------------------------------- |
| `departments` | `name` (1–100 chars, `@IsName()`), `deleted_at` (null while active) |

## API

| Method | Path               | Notes                    |
| ------ | ------------------ | ------------------------ |
| GET    | `/departments`     | paginated `Department[]`, the deleted ones last |
| GET    | `/departments/:id` | `Department`             |
| POST   | `/departments`     | `{ name }`               |
| PATCH  | `/departments/:id` | `{ name }`               |
| DELETE | `/departments/:id` | `204`, soft delete       |

Validation errors → `400 VALIDATION_FAILED`; unknown ids → `404 NOT_FOUND`.

A delete only sets `deleted_at`: the users, jobs, certifications, roles, documents and todos stay, and `GET /departments/:id` still returns the department. Editing or deleting it again → `404 NOT_FOUND`. There is no restore.

## Web

- `modules/department`: `/system/departments` (search, create, edit, delete). Listed in the system sidebar. A row opens the workspace; its edit button opens a drawer (`?department=<id>`) that auto-saves. Deleted departments are dimmed, without link or actions, and are not offered in the template editor unless already selected.
- `modules/department-workspace`: `/department/{slug}` (`slug` = department id) with its own sidebar: a `Menu` group (`user` / `jobs` / `certification-types` / `certifications` / `documents` / `roles` / `permissions` / `todos`, see `users.md`, `certifications.md`, `documents.md`, `roles.md`, `permissions.md`, `todos.md`). Department names in the list link to it.
