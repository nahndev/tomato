import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common';

@Injectable()
export class CleanupRepository {
  constructor(private readonly prisma: PrismaService) {}

  async deleteExpired(): Promise<void> {
    const where = { expiresAt: { lte: new Date() } };
    await this.prisma.$transaction([
      this.prisma.oauthPayload.deleteMany({ where }),
      this.prisma.accountToken.deleteMany({ where }),
      this.prisma.loginAttempt.deleteMany({ where }),
    ]);
  }
}
