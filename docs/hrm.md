# HRM

`apps/hrm-api` (NestJS + Prisma) and `apps/hrm-web` (Next.js) manage the people of every department (company). The HRM has its own PostgreSQL database, `hrm`, and its own users: they are not the `users` of `apps/api` ([users.md](users.md)), and neither app reads or changes those of the other.

Browsers reach the api only through `hrm-web`, which forwards `/rest/*` to `HRM_API_URL`. Swagger is at `/rest/docs`.

**There are no permissions yet**: any account that logs in through IAM can see and manage the people of every department.

## Data model

| Table | Content |
| --- | --- |
| `departments` | copy of the departments of `apps/api`: `id` (the same), `name`, `deleted_at`. Written only by the sync |
| `users` | `department_id` (FK), `name`, `family_name`, `email` (unique across departments), `eid` (unique per department), `tel`, `account_id` (IAM account) |
| `sessions` | logins of IAM accounts: hash of the cookie and the encrypted IAM refresh token |

## Departments

They come only from [CDC](cdc.md), from the topic `tomato.public.departments`: the api has no endpoint to create or change one. The consumer connects in the background, so the HRM starts and works without Kafka, with the departments it already has. The first time it connects, it reads the topic from the beginning.

A deleted department stays, marked as deleted: its users can be changed or removed, but none can be added.

While CDC is off, `pnpm db:test-departments:hrm` copies the departments of the `tomato` database with their ids ([test-departments.sql](../apps/hrm-api/prisma/test-departments.sql)). It can run again at any time, and a later sync updates the same rows. Development only: it needs both databases on the same server and a superuser.

## Login

`hrm-api` is a confidential client of [IAM](iam.md), `tomato-hrm`, with its own session (`tomato_hrm_session` cookie). It works like the [login of the web](iam.md#login-of-the-web), except that:

- Without a session, a page opens the IAM login at once, so a user already logged in to IAM is not asked for anything. `/login` shows only after a logout or a failed login.
- An account needs no HRM user to log in. When a user has the same email and no account yet, the login links them (`users.account_id`).

`<HRM_WEB_URL>/rest/auth/callback` must be registered in the client.

## API

Prefix `/rest`, authenticated by the session cookie.

| Route | Notes |
| --- | --- |
| `GET /departments?search=&page=&pageSize=` | the deleted ones last |
| `GET /departments/:id` | |
| `GET /departments/:departmentId/users?search=&page=&pageSize=` | every word of `search` must match the name, family name, email or EID |
| `GET /departments/:departmentId/users/:id` | |
| `POST /departments/:departmentId/users` | `{ name, email, familyName?, eid?, tel? }` |
| `PATCH /departments/:departmentId/users/:id` | same fields, all optional; `null` clears `familyName`, `eid` or `tel` |
| `DELETE /departments/:departmentId/users/:id` | `204` |
| `GET /auth/login`, `GET /auth/callback`, `POST /auth/logout`, `GET /auth/me` | see [Login](#login) |

Validation errors → `400 VALIDATION_FAILED`; unknown ids, or a new user in a deleted department → `404 NOT_FOUND`; duplicate email or EID → `409 CONFLICT`.

## Pages

| Path | Purpose |
| --- | --- |
| `/` | departments |
| `/departments/:id` | people of the department: search, add, edit, delete. Opened by the HRM icon of the department list of `apps/web` |
| `/login` | after a logout or a failed login |

## Setup

`scripts/setup.sh` does all of this on a fresh clone. On an existing one:

1. Create the database `hrm`: `docker compose exec postgres psql -U tomato -d tomato -c 'CREATE DATABASE hrm'`.
2. Copy `apps/hrm-api/.env.example` → `apps/hrm-api/.env` and `apps/hrm-web/.env.example` → `apps/hrm-web/.env.local`.
3. `pnpm --filter @tomato/hrm-api migrate:deploy`, then `pnpm register:hrm`.
4. `pnpm hrm:dev`, with `pnpm iam:dev` for the login.
