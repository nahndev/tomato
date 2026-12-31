import { Injectable } from '@nestjs/common';
import { PrismaErrorCode, PrismaService, isPrismaError } from '../../common';
import type { Account, Prisma } from '../../generated/prisma/client';
import type { SafeAccount } from './accounts.types';

const omit = { passwordHash: true } as const;

@Injectable()
export class AccountsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findPage(search: string, skip: number, take: number): Promise<{ items: SafeAccount[]; total: number }> {
    const where: Prisma.AccountWhereInput = search ? { email: { contains: search, mode: 'insensitive' } } : {};
    const [items, total] = await this.prisma.$transaction([
      this.prisma.account.findMany({ where, omit, skip, take, orderBy: { email: 'asc' } }),
      this.prisma.account.count({ where }),
    ]);
    return { items, total };
  }

  findById(id: string): Promise<SafeAccount | null> {
    return this.prisma.account.findUnique({ where: { id }, omit });
  }

  findWithPassword(where: { id: string } | { email: string }): Promise<Account | null> {
    return this.prisma.account.findUnique({ where });
  }

  create(data: { email: string; role?: string }): Promise<SafeAccount> {
    return this.prisma.account.create({ data, omit });
  }

  update(id: string, data: { status?: string; role?: string }): Promise<SafeAccount> {
    return this.prisma.account.update({ where: { id }, data, omit });
  }

  /** Changes the password and drops the pending links. */
  async savePassword(id: string, passwordHash: string): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.account.update({ where: { id }, data: { passwordHash } }),
      this.prisma.accountToken.deleteMany({ where: { accountId: id } }),
    ]);
  }

  /** The new link replaces the previous ones. */
  async createToken(accountId: string, tokenHash: string, expiresAt: Date): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.accountToken.deleteMany({ where: { accountId } }),
      this.prisma.accountToken.create({ data: { accountId, tokenHash, expiresAt } }),
    ]);
  }

  /** Deletes the token and returns its account, so only one call can use it. */
  async takeToken(tokenHash: string): Promise<string | null> {
    try {
      const { accountId } = await this.prisma.accountToken.delete({
        where: { tokenHash, expiresAt: { gt: new Date() } },
      });
      return accountId;
    } catch (error) {
      if (isPrismaError(error, PrismaErrorCode.RECORD_NOT_FOUND)) return null;
      throw error;
    }
  }
}
