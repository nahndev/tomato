import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaErrorCode, PrismaService, isPrismaError } from '../../common';
import type { TodoTag } from '../../generated/prisma/client';

@Injectable()
export class TodoTagsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findMany(departmentId: string): Promise<TodoTag[]> {
    return this.prisma.todoTag.findMany({ where: { departmentId }, orderBy: { name: 'asc' } });
  }

  async create(departmentId: string, data: { name: string; color: string }): Promise<TodoTag> {
    try {
      return await this.prisma.todoTag.create({ data: { ...data, departmentId } });
    } catch (error) {
      throw isPrismaError(error, PrismaErrorCode.UNIQUE_VIOLATION) ? new ConflictException() : error;
    }
  }

  async update(departmentId: string, id: string, data: { name?: string; color?: string }): Promise<TodoTag | null> {
    try {
      return await this.prisma.todoTag.update({ where: { id, departmentId }, data });
    } catch (error) {
      if (isPrismaError(error, PrismaErrorCode.RECORD_NOT_FOUND)) return null;
      throw isPrismaError(error, PrismaErrorCode.UNIQUE_VIOLATION) ? new ConflictException() : error;
    }
  }
}
