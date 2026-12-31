import type { AccountRole, AccountStatus } from "@tomato/constants";

export interface CreateAccountInput {
  email: string;
  role: AccountRole;
}

export interface UpdateAccountInput {
  status?: AccountStatus;
  role?: AccountRole;
}

export interface PasswordLink {
  url: string;
  expiresAt: string;
}
