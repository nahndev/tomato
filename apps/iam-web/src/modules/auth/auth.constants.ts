export const LoginMethod = {
  SSO: "sso",
} as const;
export type LoginMethod = (typeof LoginMethod)[keyof typeof LoginMethod];
