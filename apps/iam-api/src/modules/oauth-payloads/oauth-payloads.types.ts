export interface SavedPayload {
  model: string;
  id: string;
  payload: Record<string, unknown>;
  accountId: string | null;
  sessionUid: string | null;
  grantId: string | null;
  userAgent: string | null;
  expiresAt: Date | null;
}

export interface AccountSession {
  id: string;
  userAgent: string | null;
  loggedInAt: Date | null;
  lastUsedAt: Date;
}
