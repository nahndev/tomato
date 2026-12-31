# IAM

`apps/iam-api` (NestJS + Prisma) owns the accounts and logs users in for every other app, as an OAuth2 / OpenID Connect provider (`oidc-provider`). It has its own PostgreSQL database, `iam`. The web logs in through it, see [Login of the web](#login-of-the-web).

Browsers reach it only through `apps/iam-web` (Next.js), whose origin is the issuer, `IAM_ISSUER`. It has the login and account pages, and forwards these paths to `IAM_API_URL`:

| Path | Purpose |
| --- | --- |
| `/.well-known/openid-configuration` | discovery document |
| `/oauth/*` | `authorize`, `token`, `jwks`, `userinfo`, `revoke`, `logout` |
| `/rest/*` | REST API, Swagger at `/rest/docs` |

`iam-web` also forwards the client IP in `X-Forwarded-For` (`src/proxy.ts`): without it, every user would share one IP and its login limit. It keeps the header it receives, so in production the reverse proxy in front must overwrite it; otherwise clients can choose their IP and avoid the limit per IP (the limit per email still applies). `iam-api` trusts the header only from a private network address: do not expose it directly.

## Data model

- `accounts`: `email` (unique, lower-case), `password_hash` (argon2id, null until the first password), `status` (`AccountStatus`), `role` (`AccountRole`).
- `account_tokens`: hashes of the one-time set-password links (3 days).
- `oauth_clients`: registered apps, with the hash of their secret and their exact redirect URIs. Admins manage them in `/admin/clients`, see [Clients](#clients).
- `oauth_payloads`: sessions, grants, codes and tokens of `oidc-provider`.
- `login_attempts`: counters of the login limit.

Expired rows are deleted every hour.

## Login

1. The app sends the browser to `/oauth/authorize` (authorization code, PKCE required, scope `openid email`).
2. Without a session, IAM redirects to `/rest/interactions/:uid`, then to `/login?interaction=<uid>` of `iam-web`.
3. The page asks for the email and password and posts `{ email, password }` to `/rest/interactions/:uid/login`, then opens the returned `redirectTo`. The interaction cookie is limited to that path.
4. The app exchanges the code at `/oauth/token` (`client_secret_basic`; a public client sends only its `client_id`). The ID token holds `sub` (account id) and `email`.

| Login error | Meaning |
| --- | --- |
| `401 UNAUTHORIZED` | wrong password, unknown email, disabled account or no password yet |
| `404 NOT_FOUND` | the login expired or belongs to another browser: start again from the app |
| `429 TOO_MANY_REQUESTS` | more than 10 attempts on the email or 100 from the IP in 15 minutes |

A request that a client must not make (unknown client, redirect URI not registered) → `400`, without a redirect.

The account pages of `iam-web` use the `iam-web` client with `response_type=none`: it opens the session and returns to the page (`/account`, `/admin/accounts` or `/admin/clients`), without a code. A new page must be added to the redirect URIs of the seed and to `RETURN_PATHS` (`shared/lib/login-url.ts`).

## Login of the web

`apps/api` is the client `tomato-web`; IAM tokens never reach the browser.

1. Without a session, `proxy.ts` opens `/login?next=<page>`, which lists the login methods and waits for a click. SSO opens `GET /rest/core/auth/login?next=`; PIN and RFID are screens only and log nobody in yet.
2. The api keeps the nonce, PKCE verifier and `next` in a `tomato_login_<state>` cookie (1 hour) and redirects to IAM.
3. `GET /auth/callback` exchanges the code, finds the user and opens a session (`tomato_session` cookie), then opens `next`. Only pages of `WEB_URL` are accepted.

- **User**: found by `users.account_id`, the `sub` of the ID token as text. The first login links the user with the same email if it has no account yet; the email is never used afterwards. Without a user → `/login?error=no-access`; any other failure → `/login?error=failed`.
- **Session**: the `sessions` table of the api holds the hash of the cookie and the IAM refresh token, encrypted with `AUTH_SECRET`. Changing `AUTH_SECRET` logs everyone out. IAM alone decides how long it lasts, by accepting or refusing the refresh; the row and its cookie end after 400 days, the most browsers keep a cookie.
- **Refresh**: when the access token has expired, the next request refreshes it, once for parallel requests. A refusal ends the session (`401`); IAM unreachable → `503` and the session is kept. Open event streams check their session every minute.
- **Logout**: `POST /auth/logout` ends the session of the web only; IAM and the other apps stay logged in. `Continue with SSO` then does not ask for the password while the IAM session is alive, `Use another account` does. To log out of IAM, use `/account`.

To add a person: create the account in `/admin/accounts` and pass on its link, and create the user with the same email in the department workspace. Until the first login, changing the user's email changes which account gets linked.

When the callback misses its cookie (the web was opened on `127.0.0.1` instead of `localhost`, or the login took over an hour), the api starts the login again once, on `WEB_URL`, and opens `/system`.

`<WEB_URL>/rest/core/auth/callback` must be registered in the client.

## Clients

An app must be registered before it can log users in. There is no consent page, so only register our own apps.

| Type | For | Authenticates with |
| --- | --- | --- |
| `confidential` | an app with a server | its secret and PKCE |
| `public` | an app that runs only in the browser | PKCE only |

The type cannot change afterwards. To connect an app, give its OpenID Connect library the issuer (the `iam-web` origin), the client ID and the secret, with the code flow, PKCE `S256` and the scope `openid email`.

- Redirect URIs are compared exactly. They must use `https`, or `http` on `localhost`, `127.0.0.1` or `[::1]`, with no wildcard, fragment or credentials.
- The secret is returned only once, when it is created; IAM keeps its hash. A new secret replaces the old one at once, so the app cannot log in or refresh until it has the new one.
- A browser may call the token endpoint only for a public client, from the origin of one of its redirect URIs (CORS).
- Deleting a client also deletes its tokens. Access tokens already issued last until they expire.

| Endpoint (`/rest`, admins only) | |
| --- | --- |
| `GET /clients` | list, without the built-in `iam-web` client |
| `POST /clients` | `{ name, type, redirectUris, postLogoutRedirectUris? }` → `{ client, secret }`, `secret` is `null` for a public client |
| `PATCH /clients/:id` | `{ name?, redirectUris?, postLogoutRedirectUris? }` |
| `POST /clients/:id/secrets` | new secret; `409` for a public client |
| `DELETE /clients/:id` | |

## Sessions and tokens

- A session and refresh tokens last 30 days since their last use, access and ID tokens 15 minutes. Refreshing a token or using the pages of `iam-web` extends the session. The `iam_session` cookie lasts 400 days: only the stored session decides. A refresh token works once; using it again revokes the grant.
- Tokens belong to the session they were issued in: deleting it refuses the next refresh, so apps lose access within 15 minutes.
- Disabling an account or using a set-password link deletes all of its sessions. Changing the password keeps only the current one.
- `/oauth/logout` with a valid `id_token_hint` logs out at once; without it, the user must confirm.

## API

Prefix `/rest`, authenticated by the session cookie.

| Route | Purpose |
| --- | --- |
| `GET /me` | the logged-in account |
| `PUT /me/password` | `{ currentPassword, newPassword }`; wrong current password → `403` |
| `GET /me/sessions`, `DELETE /me/sessions/:id` | list and log out own sessions |
| `DELETE /me/sessions/current` | log out |
| `POST /password-links/redeem` | public; `{ token, password }`; unknown, used or expired → `404` |
| `GET /accounts?search=&page=&pageSize=` | admin |
| `POST /accounts` | admin; `{ email, role? }`; known email → `409` |
| `PATCH /accounts/:id` | admin; `{ status?, role? }`; admins cannot disable or demote themselves (`403`) |
| `POST /accounts/:id/password-links` | admin; `{ url, expiresAt }`, shown once and to pass on by hand; replaces the previous link |

Passwords have 12 to 200 characters.

## Pages

| Path | Purpose |
| --- | --- |
| `/login?interaction=` | email and password form, for every app that logs in through IAM. Without `interaction` it starts a login that ends on `/account` |
| `/set-password#token=` | set the password with a one-time link |
| `/account` | change the password, list and log out sessions |
| `/admin/accounts` | search, create, enable, disable accounts, change their role, issue links; admins only |
| `/admin/clients` | register, edit and delete apps, replace their secret; admins only |

## Configuration

`IAM_COOKIE_KEYS` and `IAM_SIGNING_KEYS` (base64 PKCS#8 RSA) are comma-separated lists: the first key signs, the others are still accepted. To rotate a key, put the new one first and remove the old one after 30 days; browsers whose cookie an old cookie key signed must log in again. `node scripts/iam-keys.mjs <env file>` generates the empty ones.

`pnpm db:seed:iam` reads the `SEED_*` variables. It creates the admin account, whose password it never changes afterwards, and always updates the built-in `iam-web` client. It knows no other app. Change `SEED_ADMIN_PASSWORD` outside of development.

`pnpm register:web` registers the web in development, from `WEB_URL`, `IAM_CLIENT_ID` and `IAM_CLIENT_SECRET` of `apps/api/.env`. It keeps an existing client: edit it in `/admin/clients`. In production, create the client in `/admin/clients` and copy its ID and secret to the api. `pnpm register:hrm` does the same for the HRM, from `apps/hrm-api/.env`, see [hrm.md](hrm.md#login). They run `client:register` of `iam-api`, which registers any confidential client from the `CLIENT_*` variables.

`NEXT_PUBLIC_IAM_NAME` of `iam-web` is the name shown on its pages; `NEXT_PUBLIC_ACCOUNT_URL` of the web is the account page its menu opens. Both are read at build time.
