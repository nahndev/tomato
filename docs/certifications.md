# Jobs and certifications

The jobs of the [users](users.md) of a department, and their certifications. Both belong to `apps/api` and `apps/web`.

**There are no permissions yet**: any user can manage the jobs and certifications of every department, and approve or revoke any certification.

## Data model

| Table | Content |
| --- | --- |
| `jobs` | `department_id` (FK), `name` |
| `user_jobs` | the jobs of a user: none or more, all of their department |
| `certification_types` | `department_id` (FK), `name`, `expiring_soon_days` (default 30) |
| `certifications` | `user_id` (FK), `type_id` (FK), `number`, `issuer`, `issued_on`, `expires_on`, `status`, the reasons, and who submitted, reviewed and revoked it (their email, which stays once that user is deleted), when |

The names of jobs and certification types are unique in their department, ignoring case. Prisma cannot declare that index, so it exists only in the migration. A job or type in use cannot be deleted; deleting a user deletes their certifications.

In a deleted [department](departments.md), what exists can be changed or removed, but no job, type or certification can be added.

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

## API

| Route | Notes |
| --- | --- |
| `/departments/:departmentId/jobs` | `GET ?search=&page=&pageSize=` (list), `GET /:id`, `POST`, `PATCH /:id`, `DELETE /:id`; `{ name }` |
| `/departments/:departmentId/certification-types` | the same; `{ name, expiringSoonDays? }` |
| `GET /departments/:departmentId/certifications?status=&search=&page=&pageSize=` | of every user; `status` is `draft`, `pending`, `rejected` or a validity |
| `/departments/:departmentId/users/:userId/certifications` | `GET` (list, `/:id`), `POST`, `PATCH /:id`, `DELETE /:id`; `{ typeId, issuedOn, expiresOn?, number?, issuer? }`, dates as `YYYY-MM-DD` |
| `POST .../certifications/:id/submit`, `/approve`, `/reopen` | no body |
| `POST .../certifications/:id/reject`, `/revoke` | `{ reason }` |

The jobs of a user are set by `jobIds` when [updating the user](users.md#api).

Validation errors → `400 VALIDATION_FAILED`; unknown ids, ids of another department, or an addition to a deleted department → `404 NOT_FOUND`; duplicate name, deletion of a job or type in use, or a change the status does not allow → `409 CONFLICT`.

## Web

Each page exists under `/departments/{slug}` and, for the department of the signed-in user, at the root.

- `modules/job`: `/jobs` (search, add, rename, delete).
- `modules/certification-type`: `/certification-types` (the same, with the days before an expiry).
- `modules/certification`: `/certifications` lists those of every user, filtered by status; the name of a person in a certification opens their drawer. `UserCertifications` is the `Certifications` tab of that drawer, where they are added.
