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
  SESSION: 7 * 24 * 60 * 60,
} as const;

export const OauthCookie = {
  SESSION: 'tomato_iam_session',
  INTERACTION: 'tomato_iam_interaction',
  RESUME: 'tomato_iam_resume',
} as const;
