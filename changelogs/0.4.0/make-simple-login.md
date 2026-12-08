# Make a simple login for the system

## Currently

- There is no authentication anywhere: no login page, session, token or password. The home page (`apps/web/src/app/page.tsx`) only shows "Tomato Form" and a `Get started` link to `/system`, and every page under `/system` (boards, templates, maps, settings, departments) opens for anyone.
- The api (`apps/api`, prefix `/rest`, `app.enableCors()` with defaults) has no guard, auth module or current-user notion: every endpoint is public. The web `apiClient` (`shared/lib/api-client.ts`, axios with `API_BASE_URL`) sends no credentials or auth header. The other HTTP apps (`collab`, `storage`, `copilot`) have no auth either.
- Users exist as data only: `User` (`users` table) belongs to one department (`departmentId`, cascade) with `name`, `familyName`, `email` (unique), `eid`, `tel`, avatar, addresses and roles (`UserRole` → `Role`). There is no password or credential column, and users are managed from the department workspace (`modules/user`, `/system/departments/[slug]/user`).
- Authorization is prepared but unused: `apps/authorize` syncs users, documents, roles and role permissions to SpiceDB through CDC (`docs/authorize.md`, `docs/permissions.md`), but has no HTTP surface, and the api does not check permissions ("The API does not check permissions yet", `docs/documents.md`).
- Records have no author: e.g. `Document.ownerId` is picked in a form, and todos have no creator, because the api cannot tell who is calling.
- No auth library is installed (no `passport`, `@nestjs/jwt`, `bcrypt`/`argon2`, `next-auth`, cookie parser) in `apps/api` or `apps/web`.

## Acceptance Criteria

- [x] Make page login, with input (email) and button connect as
- [x] When click, connect with that user (find by email)

## Solutions

- [x] Add endpoint for login method
- [x] Add decorator for guards and @IsPublic
- [x] Seed a default department (Tomato) and default user (admin@tomato.com)
