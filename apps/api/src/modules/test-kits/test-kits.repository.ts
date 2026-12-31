import { Injectable } from '@nestjs/common';
import { PrismaErrorCode, PrismaService, isPrismaError } from '../../common';
import type { Prisma, TestKit } from '../../generated/prisma/client';
import { QuestionType } from './questions.constants';
import type { QuestionTypeCounts, TestKitEntity } from './test-kits.types';

@Injectable()
export class TestKitsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(search: string, skip: number, take: number): Promise<{ items: TestKitEntity[]; total: number }> {
    const where: Prisma.TestKitWhereInput = search ? { name: { contains: search, mode: 'insensitive' } } : {};
    const [items, total] = await this.prisma.$transaction([
      this.prisma.testKit.findMany({ where, orderBy: [{ name: 'asc' }, { id: 'asc' }], skip, take }),
      this.prisma.testKit.count({ where }),
    ]);
    return { items: await this.withTypeCounts(items), total };
  }

  async findById(id: string): Promise<TestKitEntity | null> {
    const testKit = await this.prisma.testKit.findUnique({ where: { id } });
    if (!testKit) return null;
    const [entity] = await this.withTypeCounts([testKit]);
    return entity;
  }

  create(name: string): Promise<TestKit> {
    return this.prisma.testKit.create({ data: { name } });
  }

  async update(id: string, data: { name?: string }): Promise<boolean> {
    try {
      await this.prisma.testKit.update({ where: { id }, data });
      return true;
    } catch (error) {
      if (isPrismaError(error, PrismaErrorCode.RECORD_NOT_FOUND)) return false;
      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    const { count } = await this.prisma.testKit.deleteMany({ where: { id } });
    return count > 0;
  }

  private async withTypeCounts(testKits: TestKit[]): Promise<TestKitEntity[]> {
    const groups = await this.prisma.question.groupBy({
      by: ['testKitId', 'type'],
      where: { testKitId: { in: testKits.map(({ id }) => id) } },
      _count: true,
    });
    return testKits.map((testKit) => ({
      ...testKit,
      typeCounts: Object.fromEntries(
        Object.values(QuestionType).map((type) => [
          type,
          groups.find((group) => group.testKitId === testKit.id && group.type === type)?._count ?? 0,
        ]),
      ) as QuestionTypeCounts,
    }));
  }
}
