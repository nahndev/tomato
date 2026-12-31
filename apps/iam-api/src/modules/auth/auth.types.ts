import type { Request } from 'express';
import type { SafeAccount } from '../accounts/accounts.types';

export interface CurrentSession {
  account: SafeAccount;
  sessionUid: string;
}

export interface AuthRequest extends Request {
  current?: CurrentSession;
}

export interface LoginResult {
  redirectTo: string;
}
