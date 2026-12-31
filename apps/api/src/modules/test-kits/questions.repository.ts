import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaErrorCode, PrismaService, isPrismaError } from '../../common';
import type { Prisma } from '../../generated/prisma/client';
import type { QuestionData, QuestionEntity } from './questions.types';

@Injectable()
export class QuestionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(testKitId: string): Promise<QuestionEntity[]> {
    const questions = await this.prisma.question.findMany({
      where: { testKitId },
      orderBy: [{ position: 'asc' }, { id: 'asc' }],
    });
    return questions as unknown as QuestionEntity[];
  }

  async create(testKitId: string, data: QuestionData): Promise<QuestionEntity> {
    try {
      const { _max } = await this.prisma.question.aggregate({ where: { testKitId }, _max: { position: true } });
      const question = await this.prisma.question.create({
        data: { ...toColumns(data), testKitId, position: (_max.position ?? -1) + 1 },
      });
      return question as unknown as QuestionEntity;
    } catch (error) {
      if (isPrismaError(error, PrismaErrorCode.FOREIGN_KEY_VIOLATION)) throw new NotFoundException();
      throw error;
    }
  }

  async update(testKitId: string, id: string, data: QuestionData): Promise<QuestionEntity | null> {
    try {
      const question = await this.prisma.question.update({ where: { id, testKitId }, data: toColumns(data) });
      return question as unknown as QuestionEntity;
    } catch (error) {
      if (isPrismaError(error, PrismaErrorCode.RECORD_NOT_FOUND)) return null;
      throw error;
    }
  }

  /** Changes nothing when `ids` are no longer exactly the questions of the kit. */
  reorder(testKitId: string, ids: string[]): Promise<boolean> {
    return this.prisma.$transaction(async (transaction) => {
      const questions = await transaction.question.findMany({ where: { testKitId }, select: { id: true } });
      const knownIds = new Set(questions.map(({ id }) => id));
      if (knownIds.size !== ids.length || !ids.every((id) => knownIds.has(id))) return false;

      for (const [position, id] of ids.entries()) {
        await transaction.question.updateMany({ where: { id, testKitId, position: { not: position } }, data: { position } });
      }
      return true;
    });
  }

  async delete(testKitId: string, id: string): Promise<boolean> {
    const { count } = await this.prisma.question.deleteMany({ where: { id, testKitId } });
    return count > 0;
  }
}

function toColumns({ type, content, options, answer }: QuestionData) {
  return { type, content, options: options as unknown as Prisma.InputJsonArray, answer };
}
