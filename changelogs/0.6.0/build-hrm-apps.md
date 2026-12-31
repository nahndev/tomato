# Build the HRM apps (web + api)

## Currently

HR data

- There is no HRM app. `apps/` has `web`, `api`, `collab`, `copilot`, `authorize`, `storage`, `iam-api` and `iam-web`, and nothing in the repo covers employment records, contracts, attendance, leave or payroll.
- The closest thing to an employee is the business `User` of `apps/api` (`docs/users.md`):
  - it holds an employee id (`eid`, optional, unique per department), `name`, `familyName`, `email`, `tel`, an avatar and up to 10 addresses
  - it has no job title, manager, start or end date, contract, or employment status
  - it belongs to exactly one department (required `departmentId`), and no history is kept when its data changes
  - deleting it is a hard delete, which also removes its addresses, role assignments and sessions
- A `Department` has only a name and `deletedAt`: no parent department, head or description.
- Users are managed in the department workspace of `apps/web` (`/departments/[slug]`, `Users`), one department at a time. `GET /users` lists the users of every department.
- Permissions are given by the roles of a department, on a resource (`docs/permissions.md`). `document` is the only resource for now, so nothing controls who can see HR data.

Accounts and login

- IAM (`apps/iam-api`, `docs/iam.md`) owns the accounts and is the OAuth2 / OpenID Connect provider. A new app must be registered as a client; a user already logged in to IAM is then not asked for the password again.
- `apps/api` is the only business app that logs in through IAM, as `tomato-web`. The login flow, the `sessions` table and `SessionAuthGuard` live inside `apps/api`; no shared package holds them.
- `scripts/register-web-client.mjs` registers only that client, from `apps/api/.env`.
- Adding a person takes two steps by hand: an account in `/admin/accounts` of IAM, and a user with the same email in the department workspace. They are linked at the first login.

Existing apps to compare with

- `iam-web` + `iam-api` is the existing pair of a separate Next.js app and NestJS + Prisma api with its own database (`build-iam-apps.md`). `storage` also has its own database.
- Apps do not read each other's database. `storage` and `authorize` receive changes from `apps/api` through Kafka (Debezium, `docs/cdc.md`); `users` and `departments` are among the captured tables.
- Each app is listed by hand in several places: the root scripts (`iam:dev`, `generate`, `migrate:iam`...), `scripts/setup.sh`, `docker/postgres` (databases) and `README.md`.
- Ports `3000` to `3008` are taken, except `3002`, which no `.env.example` or doc uses.

## Acceptance Criteria

- [x] `apps/hrm-web` (Next.js) and `apps/hrm-api` (NestJS + Prisma, own database) exist and run like the other apps
- [x] One HRM app serves every department (company); each department has its own HRM page, which lists and manages only its people
- [x] Every HRM user belongs to a synced department
- [x] Given the department list of `apps/web`, when a user clicks the HRM icon of a row, then the HRM of that department opens. A deleted department has no icon
- [x] HRM logs in through IAM. Given a user already logged in to IAM, when they open HRM, then they are not asked for their password again
- [x] HRM has its own users: creating, editing or deleting one does not read or change the `users` of `apps/api`
- [ ] Given CDC is running, when a department is created, renamed or deleted in `apps/api`, then HRM shows the change (tested with Debezium-shaped events, not yet with a real Kafka and Debezium)
- [x] CDC brings only departments into HRM, no users or other tables
- [x] Given Kafka and Debezium are not running, HRM still starts, and the users of the departments it already has can be managed
- [x] Given CDC has never run, when a developer runs the test SQL, then HRM has departments to work with

## Solutions

Decisions (confirmed)

- [x] HRM owns its users in its own database. For now only HRM uses them
- [x] `apps/api` stays the owner of the departments; HRM keeps a synced copy, fed by the existing `departments` topic
- [x] Departments come only from CDC: HRM has no way to create or edit one, and a user cannot exist without one. HRM runs without CDC, but gets no new departments until it is on
- [x] For now, a SQL script fills the departments of the HRM database for testing. It uses the same ids as `apps/api`, so the HRM icon opens the right one and a later sync updates the rows instead of duplicating them. Development only: not a migration, and not run by `scripts/setup.sh`
- [x] The HRM icon is a row action of `DepartmentTable` (`modules/department`), next to edit and delete. It links to the department id on the HRM origin, read from an env variable like `NEXT_PUBLIC_ACCOUNT_URL`
- [x] HRM logs in through IAM as its own client, so the icon does not ask for the password again, and links the IAM account to the HRM user when there is one
- [x] No permissions for now: any account logged in through IAM can open and manage the HRM of every department, even without an HRM user

Implementation

- [x] `apps/hrm-api` (port 3009): modules `auth`, `sessions`, `departments`, `cdc`, `users`; `apps/hrm-web` (port 3010): `/`, `/departments/[id]`, `/login`. See `docs/hrm.md`
- [x] The test SQL is `apps/hrm-api/prisma/test-departments.sql` (`pnpm db:test-departments:hrm`)
- [x] A deleted department stays in HRM, marked as deleted; no user can be added to it
- [x] `scripts/register-web-client.mjs` becomes `scripts/register-client.mjs <web|hrm>` (`pnpm register:web`, `pnpm register:hrm`)

Not covered

- [ ] Permissions in HRM (who can open which department, who can edit): a later ticket, needed before HRM holds real HR data
- [ ] Removing the `users` of the main apps (`apps/api`, `apps/web`) in favour of the HRM users: a later ticket
      ka
