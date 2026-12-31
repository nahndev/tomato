import type { Prisma } from '../../generated/prisma/client';

export type SessionWithUser = Prisma.SessionGetPayload<{
  include: { user: { select: { departmentId: true } } };
}>;

export interface SessionTokensData {
  tokens: string;
  accessExpiresAt: Date;
}

export interface SessionRenewal extends SessionTokensData {
  /** Absent when the session was already fresh. */
  expiresAt?: Date;
}

export interface IamTokens {
  refreshToken: string;
  idToken: string;
  accessExpiresAt: Date;
}

export interface IamIdentity {
  accountId: string;
  email: string;
}

export interface IamLoginOptions {
  isSwitchingAccount: boolean;
  statePrefix?: string;
}

export interface IamLoginChecks {
  state: string;
  nonce: string;
  codeVerifier: string;
}
