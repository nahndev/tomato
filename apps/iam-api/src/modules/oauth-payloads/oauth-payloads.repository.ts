import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common';
import type { OauthPayload, Prisma } from '../../generated/prisma/client';
import { GRANT_MODEL, SESSION_MODEL } from './oauth-payloads.constants';
import type { AccountSession, SavedPayload } from './oauth-payloads.types';

const isLive = (): Prisma.OauthPayloadWhereInput => ({ OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] });

@Injectable()
export class OauthPayloadsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save({ model, id, payload, ...columns }: SavedPayload): Promise<void> {
    const data = { ...columns, payload: payload as Prisma.InputJsonObject };
    await this.prisma.oauthPayload.upsert({
      where: { model_id: { model, id } },
      update: data,
      create: { model, id, ...data },
    });
  }

  find(model: string, id: string): Promise<OauthPayload | null> {
    return this.prisma.oauthPayload.findFirst({ where: { model, id, ...isLive() } });
  }

  findSession(uid: string): Promise<OauthPayload | null> {
    return this.prisma.oauthPayload.findFirst({ where: { model: SESSION_MODEL, sessionUid: uid, ...isLive() } });
  }

  /** Updates live rows only, so it cannot bring back a session revoked at the same time. */
  async extendSession(uid: string, grantId: string | null, expiresAt: Date): Promise<void> {
    const now = new Date();
    // `oidc-provider` checks the `exp` of the payload.
    const exp = Math.floor(expiresAt.getTime() / 1000);
    await this.prisma.$executeRaw`
      UPDATE oauth_payloads SET
        payload = jsonb_set(payload, '{exp}', to_jsonb(${exp}::bigint)),
        expires_at = ${expiresAt}::timestamptz,
        updated_at = ${now}::timestamptz
      WHERE expires_at > ${now}::timestamptz
        AND ((model = ${SESSION_MODEL} AND session_uid = ${uid}) OR (model = ${GRANT_MODEL} AND id = ${grantId}))
    `;
  }

  /** False when it was already consumed. */
  async consume(model: string, id: string): Promise<boolean> {
    const { count } = await this.prisma.oauthPayload.updateMany({
      where: { model, id, consumedAt: null },
      data: { consumedAt: new Date() },
    });
    return count > 0;
  }

  async delete(model: string, id: string): Promise<void> {
    await this.prisma.oauthPayload.deleteMany({ where: { model, id } });
  }

  async deleteByGrant(model: string, grantId: string): Promise<void> {
    await this.prisma.oauthPayload.deleteMany({ where: { model, grantId } });
  }

  async listSessions(accountId: string): Promise<AccountSession[]> {
    const sessions = await this.prisma.oauthPayload.findMany({
      where: { model: SESSION_MODEL, accountId, sessionUid: { not: null }, ...isLive() },
      orderBy: { updatedAt: 'desc' },
    });
    // A token can be issued without touching its session, so look at every row of the session.
    const usages = await this.prisma.oauthPayload.groupBy({
      by: ['sessionUid'],
      where: { sessionUid: { in: sessions.flatMap(({ sessionUid }) => sessionUid ?? []) } },
      _max: { updatedAt: true },
    });
    const lastUsedAt = new Map(usages.map(({ sessionUid, _max }) => [sessionUid, _max.updatedAt]));
    return sessions.flatMap(({ sessionUid, userAgent, payload, updatedAt }) => {
      if (!sessionUid) return [];
      const { loginTs } = payload as { loginTs?: number };
      return {
        id: sessionUid,
        userAgent,
        loggedInAt: loginTs ? new Date(loginTs * 1000) : null,
        lastUsedAt: lastUsedAt.get(sessionUid) ?? updatedAt,
      };
    });
  }

  /** Deletes a session and the tokens issued in it. */
  async deleteSession(accountId: string, uid: string): Promise<boolean> {
    const { count } = await this.prisma.oauthPayload.deleteMany({ where: { accountId, sessionUid: uid } });
    return count > 0;
  }

  async deleteAllOfAccount(accountId: string): Promise<void> {
    await this.prisma.oauthPayload.deleteMany({ where: { accountId } });
  }

  async deleteAllOfClient(clientId: string): Promise<void> {
    await this.prisma.oauthPayload.deleteMany({ where: { payload: { path: ['clientId'], equals: clientId } } });
  }

  // Rows without a session (grants) stay: the kept session needs its own.
  async deleteOtherSessions(accountId: string, keptUid: string): Promise<void> {
    await this.prisma.oauthPayload.deleteMany({ where: { accountId, sessionUid: { not: keptUid } } });
  }
}
