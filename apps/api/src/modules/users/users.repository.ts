import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaErrorCode, PrismaService, isPrismaError } from '../../common';
import { USER_INCLUDE } from './users.constants';
import type { UserListFilter, UserUpdateData, UserWithRelations } from './users.types';

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(
    { departmentId, roleId }: UserListFilter,
    skip: number,
    take: number,
  ): Promise<{ items: UserWithRelations[]; total: number }> {
    const where = { ...(departmentId && { departmentId }), ...(roleId && { roles: { some: { roleId } } }) };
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

  findById(departmentId: string, id: string): Promise<UserWithRelations | null> {
    return this.prisma.user.findFirst({ where: { id, departmentId }, include: USER_INCLUDE });
  }

  findByAccountId(accountId: string): Promise<UserWithRelations | null> {
    return this.prisma.user.findUnique({ where: { accountId }, include: USER_INCLUDE });
  }

  async linkAccount(email: string, accountId: string): Promise<void> {
    try {
      await this.prisma.user.updateMany({
        where: { email: { equals: email, mode: 'insensitive' }, accountId: null },
        data: { accountId },
      });
    } catch (error) {
      // A parallel login already linked the account.
      if (!isPrismaError(error, PrismaErrorCode.UNIQUE_VIOLATION)) throw error;
    }
  }

  countRoles(departmentId: string, roleIds: string[]): Promise<number> {
    return this.prisma.role.count({ where: { departmentId, id: { in: roleIds } } });
  }

  async create(departmentId: string, data: { name: string; email: string }): Promise<UserWithRelations> {
    try {
      return await this.prisma.user.create({ data: { ...data, departmentId }, include: USER_INCLUDE });
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  async update(
    departmentId: string,
    id: string,
    { addresses, roleIds, jobIds, setting, ...fields }: UserUpdateData,
  ): Promise<UserWithRelations | null> {
    try {
      return await this.prisma.user.update({
        where: { id, departmentId },
        include: USER_INCLUDE,
        data: {
          ...fields,
          setting: setting && {
            pins: setting.pins.map(({ icon, label, link, idx }) => ({ icon, label, link, idx })),
          },
          addresses: addresses && {
            deleteMany: {},
            create: addresses.map((address, position) => ({ ...address, position })),
          },
          // Diffed so a role the user keeps never emits a CDC delete that briefly revokes it.
          roles: roleIds && {
            deleteMany: { roleId: { notIn: roleIds } },
            createMany: { data: roleIds.map((roleId) => ({ roleId })), skipDuplicates: true },
          },
          jobs: jobIds && {
            deleteMany: { jobId: { notIn: jobIds } },
            createMany: { data: jobIds.map((jobId) => ({ jobId })), skipDuplicates: true },
          },
        },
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

  private toHttpError(error: unknown): unknown {
    if (isPrismaError(error, PrismaErrorCode.UNIQUE_VIOLATION)) return new ConflictException();
    // A role or job deleted after it was checked.
    if (isPrismaError(error, PrismaErrorCode.FOREIGN_KEY_VIOLATION)) return new NotFoundException();
    return error;
  }
}
