export const ACCOUNT_PAGE_SIZE = 20;
export const SEARCH_DELAY_MS = 300;

export const AccountColumn = {
  EMAIL: "email",
  ROLE: "role",
  STATUS: "status",
  CREATED: "created",
} as const;
export type AccountColumn = (typeof AccountColumn)[keyof typeof AccountColumn];
