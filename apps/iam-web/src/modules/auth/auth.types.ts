import type { AccountRole, AccountStatus } from "@/shared/constants/account.constants";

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

export interface LoginMethodProps {
  interactionId: string;
  onBack: () => void;
}
