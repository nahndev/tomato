# Departments

A department is a named organisation node.

## Model

| Table         | Content                          |
| ------------- | -------------------------------- |
| `departments` | `name` (1–100 chars, `@IsName()`) |

## API

| Method | Path               | Notes                    |
| ------ | ------------------ | ------------------------ |
| GET    | `/departments`     | paginated `Department[]` |
| GET    | `/departments/:id` | `Department`             |
| POST   | `/departments`     | `{ name }`               |
| PATCH  | `/departments/:id` | `{ name }`               |
| DELETE | `/departments/:id` | `204`                    |

Validation errors → `400 VALIDATION_FAILED`; unknown ids → `404 NOT_FOUND`.

## Web

- `modules/department`: `/system/departments` (search, create, edit, delete). Listed in the system sidebar.
- `modules/department-workspace`: `/department/{slug}` (`slug` = department id) with its own sidebar: a `Menu` group (`user` / `documents` / `roles` / `permissions`, see `users.md`, `documents.md`, `roles.md`, `permissions.md`) and a `Todo` group (`todos/daily` / `todos/history`, see `todos.md`). Department names in the list link to it.
