import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaErrorCode, PrismaService, isPrismaError } from '../../common';
import type { Prisma } from '../../generated/prisma/client';
import { USER_INCLUDE } from './users.constants';
import type { UserData, UserWithJobs } from './users.types';

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** Every word of `search` must match a field, so a full name is found too. */
  async findMany(
    departmentId: string,
    search: string,
    skip: number,
    take: number,
  ): Promise<{ items: UserWithJobs[]; total: number }> {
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
      this.prisma.user.findMany({
        where,
        include: USER_INCLUDE,
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        skip,
        take,
      }),
      this.prisma.user.count({ where }),
    ]);
    return { items, total };
  }

  findById(departmentId: string, id: string): Promise<UserWithJobs | null> {
    return this.prisma.user.findUnique({ where: { id, departmentId }, include: USER_INCLUDE });
  }

  async create(departmentId: string, data: UserData, jobIds: string[]): Promise<UserWithJobs> {
    try {
      return await this.prisma.user.create({
        data: { ...data, departmentId, jobs: { create: jobIds.map((jobId) => ({ jobId })) } },
        include: USER_INCLUDE,
      });
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  /** `jobIds` replaces all the jobs, in the same transaction. */
  async update(
    departmentId: string,
    id: string,
    data: Partial<UserData>,
    jobIds?: string[],
  ): Promise<UserWithJobs | null> {
    try {
      return await this.prisma.user.update({
        where: { id, departmentId },
        data: { ...data, jobs: jobIds && { deleteMany: {}, create: jobIds.map((jobId) => ({ jobId })) } },
        include: USER_INCLUDE,
      });
    } catch (error) {
      if (isPrismaError(error, PrismaErrorCode.RECORD_NOT_FOUND)) return null;
      throw this.toHttpError(error);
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

  private toHttpError(error: unknown): unknown {
    if (isPrismaError(error, PrismaErrorCode.UNIQUE_VIOLATION)) return new ConflictException();
    // A job deleted after it was checked.
    if (isPrismaError(error, PrismaErrorCode.FOREIGN_KEY_VIOLATION)) return new NotFoundException();
    return error;
  }
}
