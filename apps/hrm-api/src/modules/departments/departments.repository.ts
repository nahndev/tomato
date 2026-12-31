import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common';
import type { Department, Prisma } from '../../generated/prisma/client';
import type { SyncedDepartment } from './departments.types';

@Injectable()
export class DepartmentsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(search: string, skip: number, take: number): Promise<{ items: Department[]; total: number }> {
    const where: Prisma.DepartmentWhereInput = search ? { name: { contains: search, mode: 'insensitive' } } : {};
    const [items, total] = await this.prisma.$transaction([
      this.prisma.department.findMany({
        where,
        orderBy: [{ deletedAt: { sort: 'asc', nulls: 'first' } }, { name: 'asc' }, { id: 'asc' }],
        skip,
        take,
      }),
      this.prisma.department.count({ where }),
    ]);
    return { items, total };
  }

  findById(id: string): Promise<Department | null> {
    return this.prisma.department.findUnique({ where: { id } });
  }

  async upsert({ id, name, deletedAt }: SyncedDepartment): Promise<void> {
    await this.prisma.department.upsert({
      where: { id },
      create: { id, name, deletedAt },
      update: { name, deletedAt },
    });
  }

  async markDeleted(id: string): Promise<void> {
    await this.prisma.department.updateMany({ where: { id, deletedAt: null }, data: { deletedAt: new Date() } });
  }
}
