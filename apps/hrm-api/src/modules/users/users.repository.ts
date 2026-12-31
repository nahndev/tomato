import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaErrorCode, PrismaService, isPrismaError } from '../../common';
import type { Prisma, User } from '../../generated/prisma/client';
import type { UserData } from './users.types';

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** Every word of `search` must match a field, so a full name is found too. */
  async findMany(
    departmentId: string,
    search: string,
    skip: number,
    take: number,
  ): Promise<{ items: User[]; total: number }> {
    const where: Prisma.UserWhereInput = {
      departmentId,
      AND: search
        .split(/\s+/)
        .filter(Boolean)
        .map((word) => {
          const matches = { contains: word, mode: 'insensitive' } as const;
          return { OR: [{ name: matches }, { familyName: matches }, { email: matches }, { eid: matches }] };
        }),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({ where, orderBy: [{ name: 'asc' }, { id: 'asc' }], skip, take }),
      this.prisma.user.count({ where }),
    ]);
    return { items, total };
  }

  findById(departmentId: string, id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id, departmentId } });
  }

  async create(departmentId: string, data: UserData): Promise<User> {
    try {
      return await this.prisma.user.create({ data: { ...data, departmentId } });
    } catch (error) {
      throw this.toConflict(error);
    }
  }

  async update(departmentId: string, id: string, data: Partial<UserData>): Promise<User | null> {
    try {
      return await this.prisma.user.update({ where: { id, departmentId }, data });
    } catch (error) {
      if (isPrismaError(error, PrismaErrorCode.RECORD_NOT_FOUND)) return null;
      throw this.toConflict(error);
    }
  }

  async delete(departmentId: string, id: string): Promise<boolean> {
    const { count } = await this.prisma.user.deleteMany({ where: { id, departmentId } });
    return count > 0;
  }

  async linkAccount(accountId: string, email: string): Promise<void> {
    try {
      await this.prisma.user.updateMany({ where: { email: email.toLowerCase(), accountId: null }, data: { accountId } });
    } catch (error) {
      // The account is already linked to another user.
      if (!isPrismaError(error, PrismaErrorCode.UNIQUE_VIOLATION)) throw error;
    }
  }

  private toConflict(error: unknown): unknown {
    return isPrismaError(error, PrismaErrorCode.UNIQUE_VIOLATION) ? new ConflictException() : error;
  }
}
