# Add a Tomato login page (SSO, PIN, RFID) and make the SSO login long-lasting

## Currently

Login page

- The web has no login page of its own. `/login` (`app/login/page.tsx` → `LoginRedirect`, `modules/auth`) shows `Opening the login page…` and at once opens `GET /rest/core/auth/login?next=`, which redirects to IAM. It stays on screen only for an error: `No access` (`?error=no-access`) or `Could not log in` (`?error=failed`).
- The only form a logged-out user sees is the one of `apps/iam-web` (`/login?interaction=<uid>`, `LoginForm`): email and password, titled `Log in`, `Use your Tomato account.`. It is on another origin and works only inside a login started by an app; opened directly it shows `This login has expired`.
- There is no choice of login method anywhere. The api has one flow (`AuthService.startLogin` / `finishLogin` with `IamClient`), and `LoginQueryDto` accepts only `next`, `switchAccount` and `retry`.
- `proxy.ts` sends every page without a `tomato_session` cookie to `/login?next=`, and the `401` interceptor of `api-client.ts` does the same.

SSO

- IAM (`apps/iam-api`, `docs/iam.md`) is already the OAuth2 / OpenID Connect provider, and `apps/api` is its client `tomato-web` (code flow with PKCE). While the IAM session is alive, another registered client logs in without asking for the password.
- The login belongs to the web and `apps/api` only: the flow, the `sessions` table and `SessionAuthGuard` all live in `apps/api`. `storage`, `copilot`, `collab` and `authorize` do not read the session cookie, although the web exposes `storage` and `copilot` through its rewrites (`/rest/storage`, `/rest/copilotkit`).
- The account pages of `iam-web` log in separately, as the `iam-web` client, and use the IAM session directly.

Login duration

| What | Lifetime | Extended by use |
| --- | --- | --- |
| Web session: `tomato_session` cookie and `sessions.expires_at` (`SESSION_MAX_AGE_MS`) | 7 days | no, set once at login |
| IAM session: `tomato_iam_session` cookie (`OauthTtl.SESSION`) | 7 days | only when the browser goes through `/oauth/authorize` |
| Refresh token (`OauthTtl.SESSION`) | 7 days | replaced on each refresh |
| Access and ID tokens (`OauthTtl.ACCESS_TOKEN`) | 15 minutes | renewed by the api on the next request |

- Refreshing the access token extends neither the web session nor the IAM session. Both start at the same login, so a user who works every day in the web only is still logged out after 7 days, and has to type the password again because the IAM session has expired too.
- Tokens belong to the IAM session (`expiresWithSession`): once it ends, the next refresh is refused and the api deletes the web session, so a longer web session alone would not keep the user logged in.
- The lifetimes are constants in two apps (`sessions.constants.ts` in `apps/api`, `oauth.constants.ts` in `apps/iam-api`), kept in sync by hand. There is no `Remember me` option.
- Disabling an account, changing its password or revoking a session cuts off web access within 15 minutes, through the refused refresh.

## Acceptance Criteria

- [ ] The web (`apps/web`, port 3000) has the Tomato login page, with three methods: SSO, PIN and RFID
- [ ] SSO logs in through IAM
- [ ] PIN and RFID are UI only: their screens can be opened and closed, but log nobody in and send nothing to a server
- [ ] The login page of IAM (`apps/iam-web`, port 3008) has only the email and password form, without a list of methods
- [ ] SSO keeps the user logged in for 30 days, extended each time they use an app: only 30 days without use ask for the login again
- [ ] Disabling an account, changing its password or revoking a session still cuts off access within 15 minutes
- [ ] Logging out of the web ends only the web session: IAM and the other apps stay logged in, and the web stays logged out until the user picks a login method

## Solutions

Decisions (confirmed)

- [ ] The login methods belong to the web, not to IAM. IAM stays the shared password login of every app that uses SSO
- [ ] The SSO method is the current email and password login of IAM. External providers (Google, Microsoft...) are not in this ticket
- [ ] PIN and RFID get no endpoint, table or card reader in this ticket. Checking the session in `storage`, `copilot` and `collab` is not in it either
- [ ] A login lasts 30 days, sliding: using one app extends the IAM session, so the other apps stay logged in too

Login page of IAM (`apps/iam-web`): undo the method list of `761a9f1`

- [x] `/login` renders `LoginForm` again. Remove `LoginMethods`, its test, `LoginMethod`, `LoginMethodProps` and the `Other ways to log in` button
- [x] Keep: `/login` opened without `?interaction=` starts a login that ends on `/account`; an interaction that IAM refuses (`404`) shows `This login has expired`

Login page of the web (`apps/web`, `modules/auth`)

- [x] `LoginMethods` on `/login`: the Tomato logo, a title and one button per method (`SSO`, `PIN`, `RFID`). The methods are a `LoginMethod` `as const` object in `auth.constants.ts`
- [x] `/login` no longer opens IAM by itself: it always waits for a click. A logged-out user therefore clicks once, even while the IAM session is alive
- [x] SSO opens `GET /rest/core/auth/login?next=`, so the user comes back to the page they asked for. A small `Use another account` link adds `switchAccount=true`, which asks for the password
- [x] PIN opens a screen with a masked, digits-only field; RFID opens a screen that asks to hold the card near the reader. Both have a way back and say that the method is not available yet. The PIN is neither sent nor stored
- [x] `No access` and `Could not log in` stay, shown above the methods, so the user can pick one again

Logout of the web only (replaces the logout of 0.4.0, which also ended the IAM session)

- [x] `POST /auth/logout` deletes the web session and returns `204`. The api no longer stores the ID token, which only the IAM logout needed
- [x] Remove the `tomato_logged_out` cookie and the `You are logged out` page (`7581459`): they only stopped `/login` from opening IAM by itself, which it no longer does. After a logout the user sees the login methods

30 days, sliding: `apps/iam-api`

- [x] `OauthTtl.SESSION` becomes 30 days; it also sets the lifetime of the grants and refresh tokens. Access and ID tokens stay at 15 minutes
- [x] `OauthPayloadsRepository.extendSession(sessionUid, grantId?)` moves the expiry of the live `Session` row, and of the grant, to 30 days from now. It must change both `expires_at` and `payload.exp`, because `oidc-provider` checks the one in the payload
  - one conditional `UPDATE`, not `Session.save()`: that is an upsert, so it could bring back a session revoked at the same moment, and it would replace the browser's user agent with the one of the api
- [x] Call it after each successful `refresh_token` grant, in a `provider.use()` middleware, with the `sessionUid` and `grantId` of the refresh token. If it fails, log the error and still return the tokens: the old refresh token is already used, so an error here would log the user out
- [x] Call it from `SessionGuard` too, so using the pages of `iam-web` counts as use; at most once per 15 minutes per session

30 days, sliding: `apps/api`

- [x] `SESSION_MAX_AGE_MS` becomes 30 days, and `SessionsRepository.renew` also moves `expires_at` when the tokens were really refreshed. This happens at most every 15 minutes, together with the IAM session, so no extra write per request

Cookies

- [x] The expiry of a cookie cannot follow the session: the api refreshes in the background, so it cannot reach the IAM cookie on the `iam-web` origin, and event streams cannot set the web cookie. Give `tomato_session` and `tomato_iam_session` (with its `.sig`) a fixed 400 days, the most browsers accept, and let the database row alone decide whether the session is alive
- [x] `oidc-provider` always writes `expires` from the session and ignores a configured `maxAge`: rewrite it in the same `provider.use()` middleware, only for the session cookies and never when they are being cleared
- [x] `proxy.ts` needs no change: it already treats the cookie as a hint, and a dead session gets a `401` that opens `/login?next=`

Docs

- [x] `docs/iam.md`: the login methods move from IAM to the web, and the logout no longer uses a cookie
- [x] `docs/iam.md`: new lifetimes, and key rotation: remove an old signing key after 30 days instead of 7. Removing an old cookie key may ask for the login again

Tests

- [x] `iam-web`: `/login` shows the form at once; without an interaction it starts a login; an expired interaction still shows its message
- [x] `web`: `/login` opens nothing by itself; SSO keeps `next`; PIN and RFID open, go back and call no service; the errors still show the methods
- [x] `iam-api`: a refresh extends the session and its grant; a revoked session is not brought back; a failed extension still returns the tokens; the cookie rewrite skips cleared cookies
- [x] `api`: a refresh moves `expires_at`; a request with a fresh token does not; a refused refresh still deletes the session
- [ ] By hand, with short lifetimes: use only the web past the first expiry, then open `/account` without typing the password; stay idle past the expiry and the password is asked; disable the account and access ends within 15 minutes

Order

- [x] 1. `iam-api` lifetimes and cookie; 2. `api` lifetimes and cookie
- [x] 3. login page of the web; 4. login page of IAM; 5. remove the logged-out cookie; 6. docs

Risks / not covered

- [ ] A stolen cookie or an unattended computer stays useful for longer, and there is no maximum age: a session in use never ends by itself. Users can revoke sessions in `/account`, and admins can disable the account
- [ ] A tab left open counts as use, because its event stream checks the session every minute and refreshes the tokens
- [ ] Browsers logged in before the release keep their 7-day cookies, so each user logs in once more
- [ ] After 400 days without passing through the login, the cookie ends and the user logs in again, even if active
- [ ] The method list adds one click to each login of the web, and an expired session no longer comes back by itself
- [ ] Users see PIN and RFID before they work: hide them if the release comes before their backend
