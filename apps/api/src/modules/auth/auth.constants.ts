export const IS_PUBLIC_KEY = 'isPublic';
export const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export const AuthStrategy = {
  SESSION: 'session',
  INTERNAL: 'internal',
} as const;
export type AuthStrategy = (typeof AuthStrategy)[keyof typeof AuthStrategy];
