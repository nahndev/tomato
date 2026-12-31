import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaErrorCode, PrismaService, isPrismaError } from '../../common';
import type { Prisma } from '../../generated/prisma/client';
import { CERTIFICATION_INCLUDE, type CertificationFilter, CertificationStatus } from './certifications.constants';
import type { CertificationData, CertificationOwner, CertificationRecord } from './certifications.types';
import { getFilterWhere } from './certifications.utils';

@Injectable()
export class CertificationsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findManyByUser(owner: CertificationOwner, skip: number, take: number) {
    return this.findPage(this.toOwnerWhere(owner), skip, take);
  }

  /** Every word of `search` must match the user, the type or the certification. */
  async findManyByDepartment(
    departmentId: string,
    search: string,
    filter: CertificationFilter | undefined,
    today: Date,
    skip: number,
    take: number,
  ) {
    const words = search.split(/\s+/).filter(Boolean);
    return this.findPage(
      {
        user: { departmentId },
        AND: [
          ...(filter ? [getFilterWhere(filter, today, await this.findExpiringSoonDays(departmentId))] : []),
          ...words.map((word) => {
            const matches = { contains: word, mode: 'insensitive' } as const;
            return {
              OR: [
                { user: { OR: [{ name: matches }, { familyName: matches }, { email: matches }, { eid: matches }] } },
                { type: { name: matches } },
                { number: matches },
                { issuer: matches },
              ],
            };
          }),
        ],
      },
      skip,
      take,
    );
  }

  findById(owner: CertificationOwner, id: string): Promise<CertificationRecord | null> {
    return this.prisma.certification.findFirst({
      where: { id, ...this.toOwnerWhere(owner) },
      include: CERTIFICATION_INCLUDE,
    });
  }

  async create(userId: string, data: CertificationData): Promise<CertificationRecord> {
    try {
      return await this.prisma.certification.create({ data: { ...data, userId }, include: CERTIFICATION_INCLUDE });
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  /** Changes the certification only while `from` still matches, so two changes at once cannot both succeed. */
  async updateFrom(
    owner: CertificationOwner,
    id: string,
    from: Pick<Prisma.CertificationWhereInput, 'status' | 'revokedAt'>,
    data: Prisma.CertificationUncheckedUpdateManyInput,
  ): Promise<boolean> {
    try {
      const { count } = await this.prisma.certification.updateMany({
        where: { id, ...this.toOwnerWhere(owner), ...from },
        data,
      });
      return count > 0;
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  async deleteDraft(owner: CertificationOwner, id: string): Promise<boolean> {
    const { count } = await this.prisma.certification.deleteMany({
      where: { id, ...this.toOwnerWhere(owner), status: CertificationStatus.DRAFT },
    });
    return count > 0;
  }

  private async findPage(
    where: Prisma.CertificationWhereInput,
    skip: number,
    take: number,
  ): Promise<{ items: CertificationRecord[]; total: number }> {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.certification.findMany({
        where,
        include: CERTIFICATION_INCLUDE,
        orderBy: [{ issuedOn: 'desc' }, { id: 'desc' }],
        skip,
        take,
      }),
      this.prisma.certification.count({ where }),
    ]);
    return { items, total };
  }

  private async findExpiringSoonDays(departmentId: string): Promise<number[]> {
    const types = await this.prisma.certificationType.findMany({
      where: { departmentId },
      select: { expiringSoonDays: true },
      distinct: ['expiringSoonDays'],
    });
    return types.map(({ expiringSoonDays }) => expiringSoonDays);
  }

  private toOwnerWhere({ departmentId, userId }: CertificationOwner) {
    return { userId, user: { departmentId } };
  }

  private toHttpError(error: unknown): unknown {
    // The user or the type was deleted after it was checked.
    return isPrismaError(error, PrismaErrorCode.FOREIGN_KEY_VIOLATION) ? new NotFoundException() : error;
  }
}
