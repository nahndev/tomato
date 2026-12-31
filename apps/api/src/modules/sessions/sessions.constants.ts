/** Counted from the last refresh. IAM must keep its sessions as long: see `OauthTtl` of `iam-api`. */
export const SESSION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
/** The most browsers accept: the stored session decides when the login ends. */
export const SESSION_COOKIE_MAX_AGE_MS = 400 * 24 * 60 * 60 * 1000;
/** How long an open stream can outlive its session. */
export const SESSION_WATCH_INTERVAL_MS = 60_000;

export const IAM_TIMEOUT_SECONDS = 5;
export const REFRESH_TRANSACTION = { timeout: 15_000, maxWait: 10_000 };
