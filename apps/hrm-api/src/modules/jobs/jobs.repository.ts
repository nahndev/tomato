import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaErrorCode, PrismaService, isPrismaError } from '../../common';
import type { Job, Prisma } from '../../generated/prisma/client';
import type { JobData } from './jobs.types';

@Injectable()
export class JobsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(
    departmentId: string,
    search: string,
    skip: number,
    take: number,
  ): Promise<{ items: Job[]; total: number }> {
    const where: Prisma.JobWhereInput = {
      departmentId,
      ...(search && { name: { contains: search, mode: 'insensitive' } }),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.job.findMany({ where, orderBy: [{ name: 'asc' }, { id: 'asc' }], skip, take }),
      this.prisma.job.count({ where }),
    ]);
    return { items, total };
  }

  findById(departmentId: string, id: string): Promise<Job | null> {
    return this.prisma.job.findUnique({ where: { id, departmentId } });
  }

  count(departmentId: string, ids: string[]): Promise<number> {
    return this.prisma.job.count({ where: { departmentId, id: { in: ids } } });
  }

  async create(departmentId: string, data: JobData): Promise<Job> {
    try {
      return await this.prisma.job.create({ data: { ...data, departmentId } });
    } catch (error) {
      if (isPrismaError(error, PrismaErrorCode.UNIQUE_VIOLATION)) throw new ConflictException();
      throw error;
    }
  }

  async update(departmentId: string, id: string, data: Partial<JobData>): Promise<Job | null> {
    try {
      return await this.prisma.job.update({ where: { id, departmentId }, data });
    } catch (error) {
      if (isPrismaError(error, PrismaErrorCode.RECORD_NOT_FOUND)) return null;
      if (isPrismaError(error, PrismaErrorCode.UNIQUE_VIOLATION)) throw new ConflictException();
      throw error;
    }
  }

  /** The database refuses to delete a job held by a user. */
  async delete(departmentId: string, id: string): Promise<boolean> {
    try {
      const { count } = await this.prisma.job.deleteMany({ where: { id, departmentId } });
      return count > 0;
    } catch (error) {
      if (isPrismaError(error, PrismaErrorCode.FOREIGN_KEY_VIOLATION)) throw new ConflictException();
      throw error;
    }
  }
}
