export interface Session {
  id: string;
  userAgent: string | null;
  loggedInAt: string | null;
  lastUsedAt: string;
  isCurrent: boolean;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}
