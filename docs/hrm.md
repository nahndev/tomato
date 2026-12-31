# HRM

`apps/hrm-api` (NestJS + Prisma) and `apps/hrm-web` (Next.js) manage the people of every department (company), their jobs and their certifications. The HRM has its own PostgreSQL database, `hrm`, and its own users: they are not the `users` of `apps/api` ([users.md](users.md)), and neither app reads or changes those of the other.

Browsers reach the api only through `hrm-web`, which forwards `/rest/*` to `HRM_API_URL`. Swagger is at `/rest/docs`.

**There are no permissions yet**: any account that logs in through IAM can see and manage the people of every department, and approve or revoke any certification.

## Data model

| Table | Content |
| --- | --- |
| `departments` | copy of the departments of `apps/api`: `id` (the same), `name`, `deleted_at`. Written only by the sync |
| `users` | `department_id` (FK), `name`, `family_name`, `email` (unique across departments), `eid` (unique per department), `tel`, `account_id` (IAM account) |
| `jobs` | `department_id` (FK), `name` |
| `user_jobs` | the jobs of a user: one or more, all of their department |
| `certification_types` | `department_id` (FK), `name`, `expiring_soon_days` (default 30) |
| `certifications` | `user_id` (FK), `type_id` (FK), `number`, `issuer`, `issued_on`, `expires_on`, `status`, the reasons, and who submitted, reviewed and revoked it, when |
| `sessions` | logins of IAM accounts: hash of the cookie and the encrypted IAM refresh token |

The names of jobs and certification types are unique in their department, ignoring case. Prisma cannot declare that index, so it exists only in the migration. A job or type in use cannot be deleted; deleting a user deletes their certifications.

A user created before the jobs existed may have none, until their next edit in the form.

## Departments

They come only from [CDC](cdc.md), from the topic `tomato.public.departments`: the api has no endpoint to create or change one. The consumer connects in the background, so the HRM starts and works without Kafka, with the departments it already has. The first time it connects, it reads the topic from the beginning.

A deleted department stays, marked as deleted: what it has can be changed or removed, but no user, job, type or certification can be added.

While CDC is off, `pnpm db:test-departments:hrm` copies the departments of the `tomato` database with their ids ([test-departments.sql](../apps/hrm-api/prisma/test-departments.sql)). It can run again at any time, and a later sync updates the same rows. Development only: it needs both databases on the same server and a superuser.

## Certifications

A certification has two states:

- **Approval**, stored in `status`: `draft` → `pending` (submit) → `approved` or `rejected` (review); `rejected` → `draft` (reopen). Only a draft can be edited or deleted. A reopened draft keeps the reason of its rejection until it is submitted again.
- **Validity**, only once approved. It is computed on each read (`certifications.utils.ts`), so nothing has to run when a date passes. The first match wins:

| Validity | When |
| --- | --- |
| `revoked` | it was revoked, with a reason; this is final |
| `expired` | `expires_on` has passed (it is the last valid day) |
| `expiring_soon` | `expires_on` is at most `expiring_soon_days` of its type away |
| `active` | otherwise, or without `expires_on` |

Days are UTC days: in Vietnam, a validity changes at 07:00. A renewal is a new certification.

A change applies only if the certification still has the expected status, so of two reviews at once the second gets `409`.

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
| `POST /departments/:departmentId/users` | `{ name, email, jobIds, familyName?, eid?, tel? }`; at least one job |
| `PATCH /departments/:departmentId/users/:id` | same fields, all optional; `null` clears `familyName`, `eid` or `tel`; `jobIds` replaces all the jobs |
| `DELETE /departments/:departmentId/users/:id` | `204` |
| `/departments/:departmentId/jobs` | `GET` (list, `/:id`), `POST`, `PATCH /:id`, `DELETE /:id`; `{ name }` |
| `/departments/:departmentId/certification-types` | the same; `{ name, expiringSoonDays? }` |
| `GET /departments/:departmentId/certifications?status=&search=&page=&pageSize=` | of every user; `status` is `draft`, `pending`, `rejected` or a validity |
| `/departments/:departmentId/users/:userId/certifications` | `GET` (list, `/:id`), `POST`, `PATCH /:id`, `DELETE /:id`; `{ typeId, issuedOn, expiresOn?, number?, issuer? }`, dates as `YYYY-MM-DD` |
| `POST .../certifications/:id/submit`, `/approve`, `/reopen` | no body |
| `POST .../certifications/:id/reject`, `/revoke` | `{ reason }` |
| `GET /auth/login`, `GET /auth/callback`, `POST /auth/logout`, `GET /auth/me` | see [Login](#login) |

Validation errors → `400 VALIDATION_FAILED`; unknown ids, ids of another department, or an addition to a deleted department → `404 NOT_FOUND`; duplicate email, EID or name, deletion of a job or type in use, or a change the status does not allow → `409 CONFLICT`.

## Pages

| Path | Purpose |
| --- | --- |
| `/` | departments |
| `/departments/:id` | people of the department: search, add, edit, delete. Opened by the HRM icon of the department list of `apps/web` |
| `/departments/:id/users/:userId` | a user and their certifications |
| `/departments/:id/jobs` | jobs of the department |
| `/departments/:id/certification-types` | certification types of the department |
| `/departments/:id/certifications` | certifications of every user, filtered by status |
| `/login` | after a logout or a failed login |

## Setup

`scripts/setup.sh` does all of this on a fresh clone. On an existing one:

1. Create the database `hrm`: `docker compose exec postgres psql -U tomato -d tomato -c 'CREATE DATABASE hrm'`.
2. Copy `apps/hrm-api/.env.example` → `apps/hrm-api/.env` and `apps/hrm-web/.env.example` → `apps/hrm-web/.env.local`.
3. `pnpm --filter @tomato/hrm-api migrate:deploy`, then `pnpm register:hrm`.
4. `pnpm hrm:dev`, with `pnpm iam:dev` for the login.
