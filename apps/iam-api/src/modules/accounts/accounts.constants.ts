export const AccountStatus = {
  ACTIVE: 'active',
  DISABLED: 'disabled',
} as const;
export type AccountStatus = (typeof AccountStatus)[keyof typeof AccountStatus];

export const AccountRole = {
  ADMIN: 'admin',
  MEMBER: 'member',
} as const;
export type AccountRole = (typeof AccountRole)[keyof typeof AccountRole];

export const PASSWORD_LINK_MAX_AGE_MS = 3 * 24 * 60 * 60 * 1000;
export const SEARCH_MAX_LENGTH = 254;
