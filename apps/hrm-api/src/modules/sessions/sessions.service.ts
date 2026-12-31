import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createCipheriv, createDecipheriv, createHash, hkdfSync, randomBytes } from 'node:crypto';
import type { Env } from '../../config.schema';
import { IamClient } from './iam.client';
import { SESSION_MAX_AGE_MS } from './sessions.constants';
import { SessionsRepository } from './sessions.repository';
import type { IamIdentity, IamTokens, SessionTokensData } from './sessions.types';

const CIPHER = 'aes-256-gcm';
const IV_LENGTH = 12;
const TAG_LENGTH = 16;

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
const isFresh = ({ accessExpiresAt }: { accessExpiresAt: Date }) => accessExpiresAt.getTime() > Date.now();

@Injectable()
export class SessionsService {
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
  async create(identity: IamIdentity, tokens: IamTokens): Promise<string> {
    const token = randomBytes(32).toString('base64url');
    await this.repository.create({
      ...identity,
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + SESSION_MAX_AGE_MS),
      ...this.encrypt(tokens),
    });
    return token;
  }

  async authenticate(token: string): Promise<IamIdentity | null> {
    const session = await this.repository.findActive(hashToken(token));
    if (!session || (!isFresh(session) && !(await this.refresh(session.id)))) return null;
    return { accountId: session.accountId, email: session.email };
  }

  delete(token: string): Promise<void> {
    return this.repository.delete(hashToken(token));
  }

  private refresh(id: string): Promise<boolean> {
    const pending = this.refreshes.get(id);
    if (pending) return pending;
    const refresh = this.repository
      .renew(id, async (session) => {
        if (isFresh(session)) return { tokens: session.tokens, accessExpiresAt: session.accessExpiresAt };
        const refreshToken = this.decrypt(session.tokens);
        const renewed = refreshToken && (await this.iamClient.refresh(refreshToken));
        return renewed ? this.encrypt(renewed) : null;
      })
      .finally(() => this.refreshes.delete(id));
    this.refreshes.set(id, refresh);
    return refresh;
  }

  private encrypt({ refreshToken, accessExpiresAt }: IamTokens): SessionTokensData {
    const iv = randomBytes(IV_LENGTH);
    const cipher = createCipheriv(CIPHER, this.key, iv);
    const content = Buffer.concat([cipher.update(JSON.stringify({ refreshToken })), cipher.final()]);
    return { tokens: Buffer.concat([iv, cipher.getAuthTag(), content]).toString('base64'), accessExpiresAt };
  }

  /** Returns the refresh token; null when `AUTH_SECRET` has changed. */
  private decrypt(value: string): string | null {
    const data = Buffer.from(value, 'base64');
    try {
      const decipher = createDecipheriv(CIPHER, this.key, data.subarray(0, IV_LENGTH), { authTagLength: TAG_LENGTH });
      decipher.setAuthTag(data.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH));
      const content = Buffer.concat([decipher.update(data.subarray(IV_LENGTH + TAG_LENGTH)), decipher.final()]);
      return (JSON.parse(content.toString()) as Pick<IamTokens, 'refreshToken'>).refreshToken;
    } catch {
      return null;
    }
  }
}
