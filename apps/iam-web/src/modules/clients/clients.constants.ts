/** OAuth2 client types (RFC 6749, section 2.1). */
export const ClientType = {
  /** Has a server that can keep a secret. */
  CONFIDENTIAL: "confidential",
  /** Runs in the browser: no secret, PKCE only. */
  PUBLIC: "public",
} as const;
export type ClientType = (typeof ClientType)[keyof typeof ClientType];

export const CLIENT_NAME_MAX_LENGTH = 100;

export const ClientColumn = {
  NAME: "name",
  ID: "id",
  TYPE: "type",
  REDIRECT: "redirect",
} as const;
export type ClientColumn = (typeof ClientColumn)[keyof typeof ClientColumn];
