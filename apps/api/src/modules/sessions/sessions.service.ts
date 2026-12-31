import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createCipheriv, createDecipheriv, createHash, hkdfSync, randomBytes } from 'node:crypto';
import { type Observable, exhaustMap, filter, interval, take } from 'rxjs';
import type { Env } from '../../config';
import type { SessionUser } from '../auth/auth.types';
import { IamClient } from './iam.client';
import { SESSION_MAX_AGE_MS, SESSION_WATCH_INTERVAL_MS } from './sessions.constants';
import { SessionsRepository } from './sessions.repository';
import type { IamTokens, SessionTokensData, SessionWithUser } from './sessions.types';

const CIPHER = 'aes-256-gcm';
const IV_LENGTH = 12;
const TAG_LENGTH = 16;

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
const getExpiry = () => new Date(Date.now() + SESSION_MAX_AGE_MS);
const isFresh = ({ accessExpiresAt }: { accessExpiresAt: Date }) => accessExpiresAt.getTime() > Date.now();

@Injectable()
export class SessionsService {
  private readonly logger = new Logger(SessionsService.name);
  private readonly key: Buffer;
  // One refresh per session in this process: waiting requests must not each hold a connection.
  private readonly refreshes = new Map<string, Promise<boolean>>();

  constructor(
    private readonly repository: SessionsRepository,
    private readonly iamClient: IamClient,
    config: ConfigService<Env, true>,
  ) {
    this.key = Buffer.from(hkdfSync('sha256', config.get('AUTH_SECRET', { infer: true }), '', 'session-tokens', 32));
  }

  /** Returns the token of the session cookie. */
  async create(userId: string, tokens: IamTokens): Promise<string> {
    const token = randomBytes(32).toString('base64url');
    await this.repository.create({
      tokenHash: hashToken(token),
      userId,
      expiresAt: getExpiry(),
      ...this.encrypt(tokens),
    });
    return token;
  }

  async authenticate(token: string): Promise<SessionUser | null> {
    const session = await this.findActive({ tokenHash: hashToken(token) });
    return session && { userId: session.userId, departmentId: session.user.departmentId, sessionId: session.id };
  }

  /** Emits once the session has ended. */
  watchEnd(id: string): Observable<unknown> {
    return interval(SESSION_WATCH_INTERVAL_MS).pipe(
      exhaustMap(() =>
        this.findActive({ id }).catch((error: unknown) => {
          this.logger.error(error);
          return undefined;
        }),
      ),
      filter((session) => session === null),
      take(1),
    );
  }

  /** Returns the ID token of the session, needed to log out of IAM. */
  async delete(token: string): Promise<string | null> {
    const session = await this.repository.delete(hashToken(token));
    const tokens = session && this.decrypt(session.tokens);
    return tokens?.idToken ?? null;
  }

  private async findActive(where: { id: string } | { tokenHash: string }): Promise<SessionWithUser | null> {
    const session = await this.repository.findActive(where);
    if (!session || isFresh(session)) return session;
    return (await this.refresh(session.id)) ? session : null;
  }

  private refresh(id: string): Promise<boolean> {
    const pending = this.refreshes.get(id);
    if (pending) return pending;
    const refresh = this.repository
      .renew(id, async (session) => {
        if (isFresh(session)) return { tokens: session.tokens, accessExpiresAt: session.accessExpiresAt };
        const tokens = this.decrypt(session.tokens);
        const renewed = tokens && (await this.iamClient.refresh(tokens));
        return renewed && { ...this.encrypt(renewed), expiresAt: getExpiry() };
      })
      .finally(() => this.refreshes.delete(id));
    this.refreshes.set(id, refresh);
    return refresh;
  }

  private encrypt({ refreshToken, idToken, accessExpiresAt }: IamTokens): SessionTokensData {
    const iv = randomBytes(IV_LENGTH);
    const cipher = createCipheriv(CIPHER, this.key, iv);
    const content = Buffer.concat([cipher.update(JSON.stringify({ refreshToken, idToken })), cipher.final()]);
    return { tokens: Buffer.concat([iv, cipher.getAuthTag(), content]).toString('base64'), accessExpiresAt };
  }

  /** Null when `AUTH_SECRET` has changed. */
  private decrypt(value: string): Pick<IamTokens, 'refreshToken' | 'idToken'> | null {
    const data = Buffer.from(value, 'base64');
    try {
      const decipher = createDecipheriv(CIPHER, this.key, data.subarray(0, IV_LENGTH), { authTagLength: TAG_LENGTH });
      decipher.setAuthTag(data.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH));
      const content = Buffer.concat([decipher.update(data.subarray(IV_LENGTH + TAG_LENGTH)), decipher.final()]);
      return JSON.parse(content.toString()) as Pick<IamTokens, 'refreshToken' | 'idToken'>;
    } catch {
      return null;
    }
  }
}
