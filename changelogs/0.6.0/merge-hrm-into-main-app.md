# Merge the HRM into the main application

## Currently

Two pairs of apps

- The HRM is its own pair, `apps/hrm-web` (port 3010) and `apps/hrm-api` (port 3009), with its own database `hrm` (`docs/hrm.md`). The main application is `apps/web` and `apps/api`, with the database `tomato`.
- Both work on the same departments. In the main application, a department has Users, Documents, Roles, Permissions and Todos (`/departments/[slug]`). In the HRM, the same department has Users, Jobs, Certification types and Certifications (`/departments/[id]`).
- Going from one to the other leaves the application: the HRM icon of a department opens another origin (`NEXT_PUBLIC_HRM_URL`), and nothing in the HRM leads back.
- `hrm-web` already looks like the main application, but through copies: its `modules/system` (sidebar, page layout) and account menu repeat those of `apps/web`, without the theme switcher, settings and pins.

Two lists of people

- Both databases have a `users` table for the same people, and neither app reads or changes the other's. A person is entered twice, and a change in one list never reaches the other.
- The fields in common are `department_id`, `eid`, `name`, `family_name`, `email`, `tel` and `account_id`. Only the main application has addresses, roles, an avatar, settings, todos and submissions; only the HRM has jobs and certifications.
- The same person has a different id in each database. What they share is the email (unique in each) and, once they have logged in to both, the IAM account.
- `build-hrm-apps.md` left "removing the `users` of the main apps in favour of the HRM users" to a later ticket. `add-hrm-certification.md` has since added jobs, certification types and certifications on top of the HRM users.

Rules that differ

| | Main application | HRM |
| --- | --- | --- |
| Creating a user | a name and an email; the web fills in defaults, then opens a drawer that auto-saves | a form; at least one job is required |
| Opening a user | a drawer (`?user=<id>`) | a page (`/departments/[id]/users/[user]`) |
| Login | needs a user, as a session belongs to one | any IAM account, even without a user |
| Permissions | roles of a department, on `document` only | none |

Departments through CDC

- The HRM has no department of its own: it keeps a copy fed by Kafka and Debezium (`docs/cdc.md`). Without CDC, a new or renamed department does not reach it, and development relies on a SQL script (`pnpm db:test-departments:hrm`).
- This sync has only been tested with Debezium-shaped events, not yet with a real Kafka and Debezium (`build-hrm-apps.md`).

What the separation costs

- The HRM has its own IAM client (`tomato-hrm`), login flow, `sessions` table and session cookie, similar to those of `apps/api`.
- It is also wired by hand into the root scripts (`hrm:dev`, `migrate:hrm`, `register:hrm`...), `scripts/setup.sh`, `scripts/register-client.mjs`, `docker/postgres/init.sql`, `README.md` and the docs.

## Acceptance Criteria

One application

- [x] Jobs, certification types and certifications are managed in `apps/web`, on top of `apps/api` and the `tomato` database
- [x] The sidebar of a department has Users, Jobs, Certification types and Certifications next to its other pages, and they can be pinned like them
- [x] `apps/hrm-web`, `apps/hrm-api` and everything that sets them up or runs them are gone
- [ ] Given a fresh clone, when `scripts/setup.sh` runs, then the application starts without any HRM database, IAM client or env variable
- [x] The department list has no HRM icon

One list of people

- [x] A person exists once: the user of the main application, who also has jobs and certifications
- [x] A user has any number of jobs of their department, none included. The user list shows them
- [x] Creating a user works as today: a name and an email, no job asked
- [x] The drawer of a user edits their jobs, saved like the other fields, and has a tab with their certifications
- [x] The roles, todos, submissions, addresses and avatars of the existing users are unchanged

Same behaviour as the HRM

- [x] Every criterion of `add-hrm-certification.md` on jobs, types, certifications and deleted departments still holds, except the ones replaced here: the required job and the page of a user
- [x] Given a new or renamed department, its jobs and certifications are available at once, without Kafka or Debezium
- [x] Deleting a user says that their certifications are deleted too
- [x] The tests of the HRM on jobs, types and certifications pass in the main application

## Solutions

Decisions (confirmed)

- [x] The merge covers all of it: one web app, one api, one database
- [x] The users of `apps/api` stay, as roles, todos, submissions and the CDC to SpiceDB and storage depend on them. This reverses the plan of `build-hrm-apps.md`
- [x] No HRM data is kept: no migration of rows between the databases
- [x] A job is optional, as the main application creates a user from a name and an email only
- [x] Permissions come in a later ticket

Database (`apps/api/prisma`, one additive migration)

- [x] `jobs`, `user_jobs`, `certification_types` and `certifications`, as in the HRM, with their foreign keys to the existing `departments` and `users`
- [x] The unique indexes on the lower-case names are written by hand in the migration SQL, as in the HRM
- [x] `submitted_by`, `reviewed_by` and `revoked_by` keep holding an email: the history stays readable once that user is deleted
- [x] The new tables stay out of the Debezium `table.include.list`: no other app needs them

Api (`apps/api`)

- [x] Move the modules `jobs`, `certification-types` and `certifications` with their tests; the routes stay the same
- [x] Move what they need and the api does not have: `ListQueryDto`, `IsDateOnly`, and `getActive` of the departments service
- [x] `jobIds` in the DTO that updates a user, optional and possibly empty, next to `roleIds`. Every job must be of the department
- [x] The user returned by the api includes its jobs, like its roles
- [x] Not moved: `auth`, `sessions`, `cdc`, `departments` and `users` of the HRM, replaced by those of the api

Web (`apps/web`)

- [x] Move the modules `job`, `certification-type` and `certification` with their tests, to `/departments/[slug]/jobs`, `/certification-types` and `/certifications`, and to the same pages of the signed-in user's own department at the root
- [x] Their lists use the `PageLayout`, `PageActionPortal` and `useSearchValue` of `modules/system`, instead of the copies of the HRM. Search and paging stay on the api, so the search is delayed and goes back to the first page
- [x] Three entries and their icons in `DEPARTMENT_SECTIONS` and `NAV_ICONS`
- [x] `UserDetailForm` gets a jobs select, and `UserDrawer` a Certifications tab. The drawer imports `UserCertifications` directly, so the tab also works in the drawer opened from a role
- [x] In the certifications of the department, the name of a person opens their drawer (`/departments/[slug]/user?user=<id>`)
- [x] The HRM icon, `HRM_URL`, `getHrmHref` and `NEXT_PUBLIC_HRM_URL` are removed

Removal, once the above works

- [x] `apps/hrm-web` and `apps/hrm-api`
- [x] The HRM parts of the root scripts, `scripts/setup.sh`, `scripts/register-client.mjs`, `docker/postgres/init.sql`, `README.md`, `CLAUDE.md` and the lockfile
- [x] `docs/hrm.md` becomes `docs/certifications.md` (jobs, types, certifications); `docs/users.md`, `departments.md`, `cdc.md` and `iam.md` follow

By hand, on each existing environment

- [ ] Drop the `hrm` database and delete the `tomato-hrm` client in `/admin/clients` of IAM. No script does it: check first that the database holds nothing to keep

Risks

- [ ] The HRM database cannot be recovered once dropped, so it goes last, after the merged application has been checked
- [ ] An IAM account without a user can use the HRM today, but not the main application: it loses access until a user with its email exists
- [ ] Until permissions exist, every user of the main application can approve or revoke any certification, in every department. The audience is wider than that of the HRM, so permissions are needed before real use
- [ ] Moving and removing at once makes a large change: commit the api, the web and the removal separately, so each can be reviewed and reverted

Not covered

- [ ] Permissions: who may see, review or revoke
- [ ] A certificate file, now possible with `apps/storage`
- [ ] Notifications before an expiry
