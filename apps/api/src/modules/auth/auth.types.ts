import type { Request } from 'express';

export interface SessionUser {
  userId: string;
  departmentId: string;
  sessionId: string;
}

export interface AuthRequest extends Request {
  user?: SessionUser;
  isInternalCall?: boolean;
}

export interface StartedLogin {
  url: string;
  state: string;
  /** Content of the login cookie. */
  cookie: string;
}

export interface FinishedLogin {
  redirectTo: string;
  sessionToken: string | null;
}

export interface LogoutResult {
  redirectTo: string;
}
