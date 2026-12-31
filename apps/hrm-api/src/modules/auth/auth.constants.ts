/** Named apart from the cookies of the web: cookies of `localhost` are shared by every port. */
export const SESSION_COOKIE = 'tomato_hrm_session';

/** `?error=` of the login page of `hrm-web`. */
export const LoginError = {
  FAILED: 'failed',
} as const;
export type LoginError = (typeof LoginError)[keyof typeof LoginError];

export const IS_PUBLIC_KEY = 'isPublic';

/** One cookie per login, named after its `state`, so two tabs can log in at once. */
export const LOGIN_COOKIE_PREFIX = 'tomato_hrm_login_';
export const LOGIN_MAX_AGE_MS = 60 * 60 * 1000;
/** Starts the `state` of a login that was started again, which happens only once. */
export const RETRY_STATE_PREFIX = 'retry-';
/** A longer page URL would not fit in the login cookie. */
export const NEXT_MAX_LENGTH = 2000;
