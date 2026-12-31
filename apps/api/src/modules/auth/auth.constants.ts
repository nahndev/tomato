export const SESSION_COOKIE = 'tomato_session';
/** Tells the web login page to wait for a click: IAM is still logged in and would open a session at once. */
export const LOGGED_OUT_COOKIE = 'tomato_logged_out';
export const INTERNAL_KEY_HEADER = 'x-internal-key';

/** `?error=` of the web login page. */
export const LoginError = {
  FAILED: 'failed',
  /** Logged in to IAM, but no user of the app has this account. */
  NO_ACCESS: 'no-access',
} as const;
export type LoginError = (typeof LoginError)[keyof typeof LoginError];

export const IS_PUBLIC_KEY = 'isPublic';

/** One cookie per login, named after its `state`, so two tabs can log in at once. */
export const LOGIN_COOKIE_PREFIX = 'tomato_login_';
export const LOGIN_MAX_AGE_MS = 60 * 60 * 1000;
/** Starts the `state` of a login that was started again, which happens only once. */
export const RETRY_STATE_PREFIX = 'retry-';
/** A longer page URL would not fit in the login cookie. */
export const NEXT_MAX_LENGTH = 2000;

export const AuthStrategy = {
  SESSION: 'session',
  INTERNAL: 'internal',
} as const;
export type AuthStrategy = (typeof AuthStrategy)[keyof typeof AuthStrategy];
