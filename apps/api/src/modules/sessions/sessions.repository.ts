import { Injectable } from '@nestjs/common';
import { PrismaErrorCode, PrismaService, isPrismaError } from '../../common';
import type { Session } from '../../generated/prisma/client';
import { REFRESH_TRANSACTION } from './sessions.constants';
import type { SessionRenewal, SessionTokensData, SessionWithUser } from './sessions.types';

@Injectable()
export class SessionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** Also drops the expired sessions. */
  async create(data: SessionTokensData & { tokenHash: string; userId: string; expiresAt: Date }): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.session.deleteMany({ where: { expiresAt: { lte: new Date() } } }),
      this.prisma.session.create({ data }),
    ]);
  }

  findActive(where: { id: string } | { tokenHash: string }): Promise<SessionWithUser | null> {
    return this.prisma.session.findUnique({
      where: { ...where, expiresAt: { gt: new Date() } },
      include: { user: { select: { departmentId: true } } },
    });
  }

  /**
   * Locks the row while `renew` runs, as a refresh token works only once.
   * Deletes the session when it returns null; returns whether the session remains.
   */
  renew(id: string, renew: (session: Session) => Promise<SessionRenewal | null>): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM sessions WHERE id = ${id}::uuid FOR UPDATE`;
      const session = await tx.session.findUnique({ where: { id } });
      if (!session) return false;
      const data = await renew(session);
      if (data) await tx.session.update({ where: { id }, data });
      else await tx.session.delete({ where: { id } });
      return data !== null;
    }, REFRESH_TRANSACTION);
  }

  async delete(tokenHash: string): Promise<Session | null> {
    try {
      return await this.prisma.session.delete({ where: { tokenHash } });
    } catch (error) {
      if (isPrismaError(error, PrismaErrorCode.RECORD_NOT_FOUND)) return null;
      throw error;
    }
  }
}
