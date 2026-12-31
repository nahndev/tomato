import type { Account } from '../../generated/prisma/client';

export type SafeAccount = Omit<Account, 'passwordHash'>;

export interface PasswordLink {
  url: string;
  expiresAt: Date;
}
