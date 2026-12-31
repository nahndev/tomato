import type { AccountRole, AccountStatus } from "@tomato/constants";

export interface Account {
  id: string;
  email: string;
  status: AccountStatus;
  role: AccountRole;
  createdAt: string;
  updatedAt: string;
}

export interface LoginInput {
  email: string;
  password: string;
}
