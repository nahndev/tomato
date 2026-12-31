# Add certification to the HRM

## Currently

Request

- A job manager; a user has one or more jobs
- A certification type manager
- Certifications for a user, with two status flows:
  - approval: `Draft → Pending → Approved / Rejected`
  - validity: `Active → Expiring Soon → Expired → Revoked`

HRM data

- The HRM (`apps/hrm-api`, `apps/hrm-web`, `docs/hrm.md`) has only three tables: `departments`, `users` and `sessions`. Nothing in it covers jobs, certification types or certifications.
- An HRM `User` holds `name`, `familyName`, `email`, `eid`, `tel` and the linked IAM account. It has no job, so the HRM cannot tell what a person does or which certifications they should hold.
- A user belongs to exactly one department (company). Departments are a synced copy from `apps/api`, and the HRM cannot create or edit one.
- Deleting a user is a hard delete, and no history is kept when their data changes.

HRM pages

- `/` lists the departments and `/departments/:id` lists the people of one department. There is no menu or tab to reach another page of a department.
- A user has no page of their own: clicking a row opens the edit dialog, which holds only the fields above.

What the status flows would meet

- There are no permissions in the HRM: any account logged in through IAM can manage the people of every department, so nothing tells who may submit a certification from who may approve, reject or revoke it.
- An account can log in without an HRM user; the two are linked only when the emails match.
- The HRM runs no scheduled work, so nothing changes a status when a date passes. The only timer in the backends is the cleanup of `apps/iam-api` (`modules/cleanup`, a `setInterval`).
- The HRM does not use `apps/storage`, so it cannot hold a file such as a scanned certificate, and it sends no email or notification.

## Acceptance Criteria

Jobs

- [x] Each department has its own jobs: list, search, add, edit, delete. A name is unique in its department, ignoring case
- [x] Given the user form, when it is saved, then the user has at least one job, all from their own department
- [x] Given a user created before this ticket, they keep working without a job until their next edit in the form
- [x] Given a job held by a user, when it is deleted, then the deletion is refused with a clear message

Certification types

- [x] Each department has its own certification types: list, search, add, edit, delete. A name is unique in its department, ignoring case
- [x] A type sets how many days before the expiry date a certification becomes Expiring Soon (default 30)
- [x] Given a type used by a certification, when it is deleted, then the deletion is refused with a clear message

Certifications

- [x] A user has a page that lists their certifications with the type, dates and status
- [x] A certification has a type, an issue date (not in the future), and optionally a number, an issuer and an expiry date (after the issue date)
- [x] A new certification is a Draft. Only a Draft can be edited or deleted
- [x] Draft → Pending (submit), Pending → Approved or Rejected (review), Rejected → Draft (reopen). A rejection needs a reason, shown on the certification
- [x] Given an Approved certification, it shows one validity: Active, Expiring Soon, Expired or Revoked. The others show only their approval status
- [x] Given an Approved certification, when its expiry date enters the warning period or passes, then its validity changes without any action. The expiry date is its last valid day
- [x] Given an Approved certification without an expiry date, it stays Active until it is revoked
- [x] Given an Approved certification, Expired or not, when it is revoked with a reason, then it is Revoked for good
- [x] Any other status change is refused, including when two people review the same certification at once: only the first succeeds
- [x] The certification shows who submitted, reviewed and revoked it, and when
- [x] A department has a page listing the certifications of all its users, filtered by status, so Pending and Expiring Soon ones can be found

General

- [x] In a deleted department, no job, type or certification can be added
- [x] Ids of another department return `404 NOT_FOUND`
- [x] Tests cover every allowed and refused status change, and the validity on the days around each limit

## Solutions

Decisions (confirmed)

- [x] Jobs and certification types belong to a department, like the users: each department is a separate company
- [x] Jobs and certifications are independent: a job does not require certain types
- [x] Any Approved certification can be revoked, not only an Expired one: revoking matters most while it is still valid
- [x] A Rejected certification can be reopened as a Draft, corrected and submitted again
- [x] The warning period is set on the type, because the time needed to renew depends on it
- [x] A renewal is a new certification; the old one stays as history
- [x] No permissions yet, as in the rest of the HRM: any logged-in account can submit, approve, reject and revoke, including its own certifications

Design

- [x] Two separate states. The approval status is stored (`draft`, `pending`, `approved`, `rejected`). The validity is computed when read, from `status`, `revoked_at`, `expires_on` and the warning days of the type, so no scheduled work is needed and it is never out of date
- [x] Validity, first match wins: `revoked_at` set → Revoked; today after `expires_on` → Expired; today within the warning days → Expiring Soon; otherwise Active. "Today" is the UTC date
- [x] The api computes the validity and returns it; the web only displays it. The status filter applies the same rule in the query, so the pages and totals stay right

Database (`apps/hrm-api/prisma`, one migration)

- [x] `jobs`: `department_id`, `name`
- [x] `user_jobs`: `user_id`, `job_id` (primary key on both). Deleting the user deletes the rows; deleting the job is restricted
- [x] `certification_types`: `department_id`, `name`, `expiring_soon_days`
- [x] `certifications`: `user_id`, `type_id`, `number`, `issuer`, `issued_on`, `expires_on` (`@db.Date`), `status`, `reject_reason`, `revoke_reason`, and `submitted`, `reviewed`, `revoked` each as `_at` and `_by`. Deleting the type is restricted
- [x] `_by` holds the email of the IAM account, since an account may have no HRM user
- [x] A unique index on `department_id` and the lower-case `name` for jobs and types, written by hand in the migration SQL

Api (`apps/hrm-api`)

- [x] Modules `jobs`, `certification-types` and `certifications`, built like `users`
- [x] `/departments/:departmentId/jobs` and `/departments/:departmentId/certification-types`: list, get, create, update, delete
- [x] `jobIds` in the create and update DTOs of a user: required on create, optional on update, never empty. The user and their jobs are saved in one transaction
- [x] `/departments/:departmentId/users/:userId/certifications`: list, get, create, update, delete, and `POST :id/submit`, `/approve`, `/reject`, `/reopen`, `/revoke`
- [x] `GET /departments/:departmentId/certifications?status=&search=&page=&pageSize=` for the list of the department
- [x] Each status change updates the row only if it still has the expected status; otherwise `409 CONFLICT`. Submitting again clears the previous review
- [x] Deleting a job or type in use → `409 CONFLICT`

Web (`apps/hrm-web`)

- [x] Modules `job`, `certification-type` and `certification`, built like `user`
- [x] The layout of `apps/web` (sidebar, page card with title, search, actions and account menu) replaces the top bar of the HRM. The sidebar of a department has Users, Jobs, Certification types and Certifications; the logo goes back to the departments
- [x] `/departments/[id]/users/[userId]`: the user and their certifications. A row of the user list opens this page, and editing moves to a row action
- [x] The user form gets a job selection with multiple choice
- [x] One status badge per certification: the validity once Approved, the approval status before. Reject and revoke ask for the reason in a dialog

Docs

- [x] `docs/hrm.md`: tables, routes, pages and the two status flows

Risks

- [ ] Without permissions, an approval proves little: anyone who can log in can approve. Permissions are needed before real use
- [ ] Deleting a user also deletes their certifications and their history; the confirmation must say so
- [ ] With the UTC date, a status changes at 07:00 in Vietnam, not at midnight

Not covered

- [ ] Permissions: who may review or revoke
- [ ] Attaching a scanned certificate (needs `apps/storage` in the HRM)
- [ ] Notifications before an expiry
- [ ] Certifications required by a job, and a report of the missing ones
