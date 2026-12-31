import type { Request } from 'express';
import type { IamIdentity } from '../sessions/sessions.types';

export interface AuthRequest extends Request {
  user?: IamIdentity;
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
