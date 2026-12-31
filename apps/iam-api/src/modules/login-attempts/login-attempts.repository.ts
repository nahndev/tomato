import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common';

@Injectable()
export class LoginAttemptsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** Counts one more attempt in the current window, atomically; returns the count. */
  async increment(key: string, windowMs: number): Promise<number> {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + windowMs);
    const [row] = await this.prisma.$queryRaw<{ count: number }[]>`
      INSERT INTO login_attempts AS attempt (key, count, expires_at)
      VALUES (${key}, 1, ${expiresAt}::timestamptz)
      ON CONFLICT (key) DO UPDATE SET
        count = CASE WHEN attempt.expires_at <= ${now}::timestamptz THEN 1 ELSE attempt.count + 1 END,
        expires_at = CASE WHEN attempt.expires_at <= ${now}::timestamptz THEN EXCLUDED.expires_at ELSE attempt.expires_at END
      RETURNING count
    `;
    return row.count;
  }

  async decrement(key: string): Promise<void> {
    await this.prisma.loginAttempt.updateMany({
      where: { key, count: { gt: 0 } },
      data: { count: { decrement: 1 } },
    });
  }

  async delete(key: string): Promise<void> {
    await this.prisma.loginAttempt.deleteMany({ where: { key } });
  }
}
