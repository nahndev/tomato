import { Injectable } from '@nestjs/common';
import { PrismaErrorCode, PrismaService, isPrismaError } from '../../common';
import type { Prisma, Todo } from '../../generated/prisma/client';

export interface TodoRange {
  from?: Date;
  to?: Date;
}

export interface TodoFilter {
  /** Keeps the todos of one user; every user's when left out. */
  ownerId?: string;
}

export interface TodoUpdate {
  raw?: string;
  title?: string;
  deadlineAt?: Date | null;
  completedAt?: Date | null;
}

@Injectable()
export class TodosRepository {
  constructor(private readonly prisma: PrismaService) {}

  findMany(departmentId: string, { from, to }: TodoRange, { ownerId }: TodoFilter = {}): Promise<Todo[]> {
    const range = from || to ? { gte: from, lt: to } : null;
    const where: Prisma.TodoWhereInput = range
      ? {
          departmentId,
          ownerId,
          OR: [{ deadlineAt: range }, { createdAt: range }, { completedAt: range }, { completedAt: null }],
        }
      : { departmentId, ownerId };
    return this.prisma.todo.findMany({
      where,
      orderBy: [{ deadlineAt: { sort: 'asc', nulls: 'last' } }, { createdAt: 'asc' }],
    });
  }

  async findCompletedBefore(
    departmentId: string,
    before: Date,
    skip: number,
    take: number,
    { ownerId }: TodoFilter = {},
  ): Promise<{ items: Todo[]; total: number }> {
    const where: Prisma.TodoWhereInput = { departmentId, ownerId, completedAt: { lt: before } };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.todo.findMany({ where, orderBy: [{ completedAt: 'desc' }, { id: 'asc' }], skip, take }),
      this.prisma.todo.count({ where }),
    ]);
    return { items, total };
  }

  findById(departmentId: string, id: string): Promise<Todo | null> {
    return this.prisma.todo.findFirst({ where: { id, departmentId } });
  }

  create(
    departmentId: string,
    data: { ownerId: string; raw: string; title: string; deadlineAt: Date | null },
  ): Promise<Todo> {
    return this.prisma.todo.create({ data: { ...data, departmentId } });
  }

  async update(departmentId: string, id: string, data: TodoUpdate): Promise<Todo | null> {
    try {
      return await this.prisma.todo.update({ where: { id, departmentId }, data });
    } catch (error) {
      if (isPrismaError(error, PrismaErrorCode.RECORD_NOT_FOUND)) return null;
      throw error;
    }
  }

  async delete(departmentId: string, id: string): Promise<boolean> {
    const { count } = await this.prisma.todo.deleteMany({ where: { id, departmentId } });
    return count > 0;
  }
}
