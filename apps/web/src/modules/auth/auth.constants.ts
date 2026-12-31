export const LoginMethod = {
  SSO: "sso",
  PIN: "pin",
  RFID: "rfid",
} as const;
export type LoginMethod = (typeof LoginMethod)[keyof typeof LoginMethod];

/** `?error=` of the web login page. */
export const LoginError = {
  FAILED: "failed",
  /** Logged in to IAM, but no user of the app has this account. */
  NO_ACCESS: "no-access",
} as const;
export type LoginError = (typeof LoginError)[keyof typeof LoginError];

export const ACCOUNT_URL = `${process.env.NEXT_PUBLIC_IAM_URL ?? "http://localhost:3008"}/account`;
