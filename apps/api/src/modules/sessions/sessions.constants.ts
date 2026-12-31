/** The most browsers keep a cookie. IAM ends the login earlier, by refusing a refresh. */
export const SESSION_MAX_AGE_MS = 400 * 24 * 60 * 60 * 1000;
/** How long an open stream can outlive its session. */
export const SESSION_WATCH_INTERVAL_MS = 60_000;

export const IAM_TIMEOUT_SECONDS = 5;
export const REFRESH_TRANSACTION = { timeout: 15_000, maxWait: 10_000 };
