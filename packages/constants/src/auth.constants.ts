export const SESSION_COOKIE = 'tomato_session';
export const INTERNAL_KEY_HEADER = 'x-internal-key';

/** `?error=` of the web login page. */
export const LoginError = {
  FAILED: 'failed',
  /** Logged in to IAM, but no user of the app has this account. */
  NO_ACCESS: 'no-access',
} as const;
export type LoginError = (typeof LoginError)[keyof typeof LoginError];
