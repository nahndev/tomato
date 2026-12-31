export const OauthResponseType = {
  CODE: 'code',
  /** Only opens the IAM session: the client gets no code or token. */
  NONE: 'none',
} as const;
export type OauthResponseType = (typeof OauthResponseType)[keyof typeof OauthResponseType];

/** Client of the account manager pages of `iam-web`. */
export const ACCOUNT_CLIENT_ID = 'iam-web';

/** Paths served by `oidc-provider`, outside of the REST prefix. */
export const OAUTH_PATHS = ['/oauth/', '/.well-known/'];

export const OauthTtl = {
  ACCESS_TOKEN: 15 * 60,
  AUTHORIZATION_CODE: 60,
  INTERACTION: 60 * 60,
  /** Counted from the last use. */
  SESSION: 30 * 24 * 60 * 60,
} as const;

/** The pages of `iam-web` extend their session at most this often. */
export const SESSION_EXTEND_INTERVAL = 15 * 60;

/** The most browsers accept: the stored session decides when the login ends. */
export const SESSION_COOKIE_MAX_AGE_MS = 400 * 24 * 60 * 60 * 1000;

export const OauthCookie = {
  SESSION: 'tomato_iam_session',
  INTERACTION: 'tomato_iam_interaction',
  RESUME: 'tomato_iam_resume',
} as const;

/** The session cookie and its signature. */
export const SESSION_COOKIE_PATTERN = new RegExp(`^${OauthCookie.SESSION}(\\.sig)?=`);
export const CLEARED_COOKIE_EXPIRES = 'expires=Thu, 01 Jan 1970';
