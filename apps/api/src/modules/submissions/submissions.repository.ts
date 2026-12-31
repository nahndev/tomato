import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common';
import type { Prisma } from '../../generated/prisma/client';
import { ValueType } from '../boards/boards.constants';
import {
  DisplayBucket,
  LATEST_TEMPLATE_VERSION_INCLUDE,
  SUBMISSION_CLOCKS_INCLUDE,
  SUBMISSION_CREATOR_SELECT,
  SUBMISSION_DETAIL_INCLUDE,
  SUBMISSION_INCLUDE,
  SUBMISSION_OMIT,
  UPDATED_SUBMISSION_SELECT,
} from './submissions.constants';
import type {
  LatestVersionTemplate,
  SubmissionDisplayDoc,
  SubmissionClocksEntity,
  SubmissionCreator,
  SubmissionEntity,
  SubmissionDetailEntity,
  SubmissionFilter,
  SubmissionRange,
  SubmissionValuesUpdate,
  UpdatedSubmissionEntity,
} from './submissions.types';

function toDateWhere(widget: string, filter: { lt: number } | { gte: number }): Prisma.SubmissionWhereInput {
  return { dataDisplays: { path: [widget, ValueType.DEFAULT, DisplayBucket.DATE], ...filter } };
}

function toRangeWhere({ startWidget, endWidget, from, to }: SubmissionRange): Prisma.SubmissionWhereInput[] {
  const startsBeforeEnd = toDateWhere(startWidget, { lt: to });
  const startsInRange = toDateWhere(startWidget, { gte: from });
  if (!endWidget) return [startsBeforeEnd, startsInRange];
  return [startsBeforeEnd, { OR: [toDateWhere(endWidget, { gte: from }), startsInRange] }];
}

@Injectable()
export class SubmissionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(
    filters: SubmissionFilter[],
    skip: number,
    take: number,
  ): Promise<{ items: SubmissionEntity[]; total: number }> {
    const where = {
      OR: filters.map(({ templateId, range }) => ({
        templateVersion: { templateId },
        AND: range ? toRangeWhere(range) : [],
      })),
    } satisfies Prisma.SubmissionWhereInput;
    const [items, total] = await this.prisma.$transaction([
      this.prisma.submission.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        include: SUBMISSION_INCLUDE,
        omit: SUBMISSION_OMIT,
      }),
      this.prisma.submission.count({ where }),
    ]);
    return { items: items as unknown as SubmissionEntity[], total };
  }

  async findById(id: string): Promise<SubmissionDetailEntity | null> {
    const entity = await this.prisma.submission.findUnique({
      where: { id },
      include: SUBMISSION_DETAIL_INCLUDE,
      omit: SUBMISSION_OMIT,
    });
    return entity as unknown as SubmissionDetailEntity | null;
  }

  async findWithClocks(id: string): Promise<SubmissionClocksEntity | null> {
    const entity = await this.prisma.submission.findUnique({ where: { id }, include: SUBMISSION_CLOCKS_INCLUDE });
    return entity as unknown as SubmissionClocksEntity | null;
  }

  findCreator(userId: string): Promise<SubmissionCreator | null> {
    return this.prisma.user.findUnique({ where: { id: userId }, select: SUBMISSION_CREATOR_SELECT });
  }

  async findLatestVersionTemplate(templateId: string): Promise<LatestVersionTemplate | null> {
    const template = await this.prisma.template.findUnique({
      where: { id: templateId },
      include: LATEST_TEMPLATE_VERSION_INCLUDE,
    });
    return template as unknown as LatestVersionTemplate | null;
  }

  async create(
    templateVersionId: string,
    title: string,
    createdById: string | null,
    createdAt: Date,
    dataDisplays: SubmissionDisplayDoc,
  ): Promise<SubmissionEntity> {
    const entity = await this.prisma.submission.create({
      data: {
        templateVersionId,
        title,
        givenTitle: title,
        createdById,
        createdAt,
        updatedAt: createdAt,
        dataDisplays: dataDisplays as Prisma.InputJsonValue,
      },
      include: SUBMISSION_INCLUDE,
      omit: SUBMISSION_OMIT,
    });
    return entity as unknown as SubmissionEntity;
  }

  async updateValues(
    id: string,
    { data, dataClocks, dataDisplays, title, givenTitle, metaClocks, updatedAt }: SubmissionValuesUpdate,
  ): Promise<UpdatedSubmissionEntity> {
    const entity = await this.prisma.submission.update({
      where: { id },
      data: {
        data: data as Prisma.InputJsonValue,
        dataClocks: dataClocks as Prisma.InputJsonValue,
        dataDisplays: dataDisplays as Prisma.InputJsonValue,
        title,
        givenTitle,
        metaClocks: metaClocks as Prisma.InputJsonValue,
        updatedAt,
      },
      select: UPDATED_SUBMISSION_SELECT,
    });
    return entity as unknown as UpdatedSubmissionEntity;
  }

  delete(id: string): Promise<string[]> {
    return this.prisma.$transaction(async (tx) => {
      const removed = await tx.submission.findMany({
        where: { OR: [{ id }, { dependents: { some: { sourceId: id } } }] },
        select: { id: true, ...SUBMISSION_INCLUDE },
      });
      if (!removed.some((submission) => submission.id === id)) return [];
      await tx.submission.deleteMany({ where: { id: { in: removed.map((submission) => submission.id) } } });
      return [...new Set(removed.map(({ templateVersion }) => templateVersion.templateId))];
    });
  }
}
