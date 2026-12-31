export const USER_PAGE_SIZE = 20;
export const USER_EID_MAX_LENGTH = 50;
export const USER_NAME_MAX_LENGTH = 100;
export const USER_EMAIL_MAX_LENGTH = 254;
export const USER_MAX_JOBS = 50;
export const USER_TEL_PATTERN = /^\+?[0-9][0-9 ()-]{2,31}$/;

export const UserColumn = {
  NAME: "name",
  EID: "eid",
  EMAIL: "email",
  TEL: "tel",
  JOBS: "jobs",
} as const;
export type UserColumn = (typeof UserColumn)[keyof typeof UserColumn];
