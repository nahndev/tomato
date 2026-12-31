import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaErrorCode, PrismaService, isPrismaError } from '../../common';
import type { CertificationType, Prisma } from '../../generated/prisma/client';
import type { CertificationTypeData } from './certification-types.types';

@Injectable()
export class CertificationTypesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(
    departmentId: string,
    search: string,
    skip: number,
    take: number,
  ): Promise<{ items: CertificationType[]; total: number }> {
    const where: Prisma.CertificationTypeWhereInput = {
      departmentId,
      ...(search && { name: { contains: search, mode: 'insensitive' } }),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.certificationType.findMany({ where, orderBy: [{ name: 'asc' }, { id: 'asc' }], skip, take }),
      this.prisma.certificationType.count({ where }),
    ]);
    return { items, total };
  }

  findById(departmentId: string, id: string): Promise<CertificationType | null> {
    return this.prisma.certificationType.findUnique({ where: { id, departmentId } });
  }

  async create(departmentId: string, data: CertificationTypeData): Promise<CertificationType> {
    try {
      return await this.prisma.certificationType.create({ data: { ...data, departmentId } });
    } catch (error) {
      if (isPrismaError(error, PrismaErrorCode.UNIQUE_VIOLATION)) throw new ConflictException();
      throw error;
    }
  }

  async update(departmentId: string, id: string, data: Partial<CertificationTypeData>): Promise<CertificationType | null> {
    try {
      return await this.prisma.certificationType.update({ where: { id, departmentId }, data });
    } catch (error) {
      if (isPrismaError(error, PrismaErrorCode.RECORD_NOT_FOUND)) return null;
      if (isPrismaError(error, PrismaErrorCode.UNIQUE_VIOLATION)) throw new ConflictException();
      throw error;
    }
  }

  /** The database refuses to delete a certification type used by a certification. */
  async delete(departmentId: string, id: string): Promise<boolean> {
    try {
      const { count } = await this.prisma.certificationType.deleteMany({ where: { id, departmentId } });
      return count > 0;
    } catch (error) {
      if (isPrismaError(error, PrismaErrorCode.FOREIGN_KEY_VIOLATION)) throw new ConflictException();
      throw error;
    }
  }
}
