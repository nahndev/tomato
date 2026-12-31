# Build the IAM apps (web + api) with OAuth2 SSO login and account management, and log in to the web through them

## Currently

- There is no identity app: `apps/` has `web`, `api`, `authorize`, `storage`, `collab` and `copilot`. Login lives inside the business api (`apps/api/src/modules/auth`) and its page inside `apps/web`. `apps/authorize` is not a login service: it only syncs relationships to SpiceDB from Kafka and has no HTTP surface.
- Login does not prove who the user is: `POST /auth/login` takes only an `email`, finds the user and signs a session, so anyone who knows an email can connect as that user (`make-simple-login.md`). The `users` table has no password, credential or external identity column.
- There is no OAuth2 or SSO: no authorization or token endpoint, client registration, consent, refresh token or external provider, and no library for it. `apps/api` only has `@nestjs/jwt`, `passport`, `passport-jwt` and `passport-custom`.
- The session is a JWT signed with HS256 and a shared secret (`AUTH_SECRET`), payload `{ sub, departmentId }`, valid 7 days, in the `tomato_session` cookie (`SESSION_COOKIE`, `httpOnly`, `sameSite: lax`). Another app could verify it only by holding the same secret. Sessions are not stored: logout only clears the cookie, so a token cannot be revoked before it expires.
- In the api, `SessionAuthGuard` protects every route except `@IsPublic()` ones; `@IsInternal()` routes check the `x-internal-key` header instead (used by `collab`). `storage`, `collab` and `copilot` do not check the session on their own endpoints, although the web exposes `storage` and `copilot` through its rewrites (`/rest/storage`, `/rest/copilotkit`).
- In the web:
  - `/login` shows `LoginForm` (`modules/auth`): an email input and a `Connect as` button, then a redirect to `?next=` or `/system`.
  - `proxy.ts` redirects to `/login` when the session cookie is absent; it checks only that the cookie exists, not that it is valid.
  - `useSession` calls `/auth/login`, `/auth/logout` and `/auth/me` through the `/rest/core` rewrite, so the cookie belongs to the web's own origin.
- There is no account management: a user cannot manage their own credentials or sessions. `AccountMenu` shows only the name, email and `Log out`, and the `Credential` tab of the user drawer is a placeholder (`No credentials yet.`).
- Accounts are the business users: `User` in the api database belongs to exactly one department (required `departmentId`, deleted with it), has a unique `email`, and is created and edited from the department workspace (`docs/users.md`). Roles, todos, documents and submissions refer to its id, and the `users` table feeds SpiceDB through CDC.
- `/auth/me` and `PUT /auth/me/setting` (sidebar pins) are in the same api `auth` module as the login, but return and save business user data.

## Acceptance Criteria

Apps

- [x] `apps/iam-api` (NestJS + Prisma, own `iam` database) and `apps/iam-web` (Next.js) exist and run with `pnpm dev`, `build`, `lint`, `typecheck` and `test` like the other apps
- [ ] `scripts/setup.sh` on a fresh clone gives a working login with a seeded admin account (script updated, not yet run on a fresh clone)

SSO (OAuth2)

- [x] IAM is an OAuth2 / OpenID Connect provider: authorization code flow with PKCE, refresh tokens, discovery document and public keys (JWKS)
- [x] Only registered clients with an exact redirect URI can use it; any other client or redirect URI is refused without redirecting
- [x] Given a user already logged in to IAM, when a second registered client asks for login, then they are not asked for their password again
- [x] An IAM admin can register, edit and delete clients (confidential or public) and replace their secret, which is shown only once

Login

- [x] Given a logged-out user opens a web page, when they log in on the IAM page with email and password, then they come back to the page they asked for
- [x] A wrong password, unknown email and disabled account show the same error, and repeated failures are slowed down
- [x] An email alone no longer connects anyone: the old `POST /auth/login` and the web `LoginForm` are gone
- [x] Given an account without a business user in the api, when it logs in to the web, then it sees a clear "no access" page, not a redirect loop
- [x] Log out in the web ends both the web and the IAM session

Account manager

- [x] A user can change their password, and see and revoke their own sessions
- [x] An IAM admin can list, search, create, disable and enable accounts, and issue a one-time link to set a password; other accounts cannot open these pages or call their endpoints
- [x] Disabling an account, changing its password or revoking a session cuts off web access within 15 minutes

Existing data

- [x] Existing users keep their id, department, roles, todos, documents, submissions and pins after the switch
- [x] `@IsInternal()` calls from `collab` still work

## Solutions

Decisions (confirmed)

- [x] IAM is the provider that our apps log in through. External providers (Google, Microsoft...) are not in this ticket; they can be added later as another login method of IAM without changing the web or api
- [x] Login is email + password. No self sign-up: an admin creates the account
- [x] IAM owns only the identity (`accounts`: email, password, status). The business `User` stays in the api and is linked by `users.account_id`, so no foreign key or CDC topic changes

`apps/iam-api` (port 3007, prefix `/rest`)

- [x] Use a certified provider library (`oidc-provider`) rather than writing the protocol by hand. It is ESM only, but `require` loads it from our CommonJS Nest build (Node ≥ 22, or ≥ 20.19 with a warning)
- [x] Tables: `accounts` (`email` unique and lower-case, `password_hash`, `status`, `role`: `admin` / `member`), `account_tokens` (hashed one-time set-password tokens with an expiry), `oauth_clients` (hashed secret, redirect URIs), plus the storage of the library (sessions, grants, codes, refresh tokens)
- [x] Modules: `oauth` (provider and its Prisma adapters), `oauth-payloads` (its storage), `auth` (session guard and password check for the login page), `login-attempts`, `accounts` (admin), `clients` (admin), `me` (own password and sessions), `cleanup` (expired rows)
- [x] Hash passwords with argon2id; limit login attempts per email and per IP; sign tokens with an asymmetric key from the env, so clients verify them with the JWKS and share no secret
- [x] Access token 15 minutes; refresh token 7 days, rotated on each use. Disabling an account, changing its password or revoking a session deletes the related refresh tokens
- [x] Seed the `tomato-web` and `iam-web` clients and an `admin@tomato.com` admin account, with the password read from the env

`apps/iam-web` (port 3008)

- [x] Pages: `/login`, `/set-password`, `/account` (password, sessions), `/admin/accounts`, `/admin/clients`; built with `@tomato/ui` and `@tomato/tailwind-config`
- [x] It rewrites the OAuth2 and `/rest` paths to `iam-api`, so browser, cookies and issuer all use the `iam-web` origin. The IAM cookie needs its own name: cookies on `localhost` are shared between ports

`apps/api` (the OAuth2 client; tokens never reach the browser, except the ID token in the logout URL)

- [x] `GET /auth/login?next=` creates `state`, `nonce` and the PKCE verifier in a short-lived `httpOnly` cookie and redirects to IAM; `GET /auth/callback` checks them, exchanges the code, opens the session and redirects to `next` (pages of `WEB_URL` only)
- [x] New `sessions` table (user, hashed cookie token, encrypted refresh and ID tokens, access expiry). The `tomato_session` cookie holds a random token instead of a 7-day JWT, and is `secure` when `WEB_URL` is https
- [x] `SessionStrategy` loads the session and refreshes it with IAM when the access token has expired; a refusal deletes the session and returns `401`; IAM unreachable returns `503` and keeps it. Open event streams check their session every minute. Lock the row while refreshing: two parallel requests must not use the same rotated token
- [x] Migration: `users.account_id` (nullable, unique). The first login links the user with the same email if it has no account yet; afterwards only `account_id` is used, so editing a user's email never changes who can log in
- [x] `POST /auth/logout` deletes the session and returns the IAM logout URL. `/auth/me` and `PUT /auth/me/setting` keep their contract

`apps/web`

- [x] `proxy.ts` and the `401` interceptor of `api-client.ts` send the user to `/login?next=`, which opens `/rest/core/auth/login?next=`; remove `LoginForm`, `loginSchema` and the login mutation. `/login` has no form: it starts the login, or shows the "no access" / login failed page
- [x] `AccountMenu`: add a `Manage account` link to IAM, and follow the logout URL. Replace the placeholder `Credential` tab of the user drawer with the link state (linked or not)

Setup and docs

- [x] Add the `iam` database to `docker/postgres/init.sql` (`make db-init` for existing volumes), migrate and seed in `scripts/setup.sh`, add `.env.example` files, and a `migrate:iam` script
- [x] Update `README.md` and `docs/users.md`; add `docs/iam.md`

Tests

- [x] api: callback (bad `state`, unknown account, first link, already linked), refresh (expired, refused, parallel) and logout
- [x] iam-api: login errors, rate limit, client and redirect URI checks, admin-only endpoints, revocation

Order

- [x] 1. `iam-api` with the seeded clients and account (done); 2. `iam-web` login and account manager (done); 3. api and web switch (done), removing the email login in the same release

Risks / not covered

- [ ] The switch logs everyone out once, and each existing user needs an IAM account with the same email before they can log in: an admin creates them in `/admin/accounts` and passes on the links
- [ ] A user's email can be edited in the department workspace before the first link, which would link them to another person's account: fill `account_id` by hand where this matters
- [ ] There is no mail service, so an admin passes on the set-password links by hand and there is no "forgot password" email
- [ ] IAM becomes required for login: when it is down, open sessions work only until their access token expires
- [ ] `storage`, `collab` and `copilot` still do not check the session: separate ticket
