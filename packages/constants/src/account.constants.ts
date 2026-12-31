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

export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 200;
