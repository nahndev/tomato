import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoginError } from '@tomato/constants';
import { z } from 'zod';
import type { Env } from '../../config';
import { IamClient } from '../sessions/iam.client';
import { SessionsService } from '../sessions/sessions.service';
import { UsersService } from '../users/users.service';
import type { UserSetting, UserWithRelations } from '../users/users.types';
import { NEXT_MAX_LENGTH, RETRY_STATE_PREFIX } from './auth.constants';
import type { FinishedLogin, LogoutResult, SessionUser, StartedLogin } from './auth.types';
import type { LoginQueryDto } from './dto/login-query.dto';

const loginCookieSchema = z.object({ nonce: z.string(), codeVerifier: z.string(), next: z.string() });

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly webUrl: string;

  constructor(
    private readonly usersService: UsersService,
    private readonly sessionsService: SessionsService,
    private readonly iamClient: IamClient,
    config: ConfigService<Env, true>,
  ) {
    this.webUrl = config.get('WEB_URL', { infer: true });
  }

  /** Null when IAM cannot be reached. */
  async startLogin({ next, switchAccount, retry }: LoginQueryDto): Promise<StartedLogin | null> {
    try {
      const { url, state, nonce, codeVerifier } = await this.iamClient.startLogin({
        isSwitchingAccount: switchAccount === 'true',
        statePrefix: retry && RETRY_STATE_PREFIX,
      });
      return { url, state, cookie: JSON.stringify({ nonce, codeVerifier, next: this.toLocalUrl(next) }) };
    } catch (error) {
      this.logger.error(error);
      return null;
    }
  }

  /** Always returns a page to open: the browser is on its way back from IAM. */
  async finishLogin(
    search: string,
    state: string,
    cookie: string | null,
    previousToken: string | null,
  ): Promise<FinishedLogin> {
    // The login started on another host (`127.0.0.1`) or its cookie expired: start again on `WEB_URL`.
    if (!cookie && !state.startsWith(RETRY_STATE_PREFIX)) {
      return { redirectTo: new URL('/rest/core/auth/login?retry=true', this.webUrl).href, sessionToken: null };
    }
    try {
      const { nonce, codeVerifier, next } = loginCookieSchema.parse(JSON.parse(cookie ?? 'null'));
      const { identity, tokens } = await this.iamClient.finishLogin(search, { state, nonce, codeVerifier });
      if (previousToken) await this.sessionsService.delete(previousToken);
      const user = await this.usersService.findByAccount(identity.accountId, identity.email);
      if (!user) return { redirectTo: this.getErrorUrl(LoginError.NO_ACCESS), sessionToken: null };
      return {
        redirectTo: this.toLocalUrl(next),
        sessionToken: await this.sessionsService.create(user.id, tokens),
      };
    } catch (error) {
      this.logger.warn(error);
      return { redirectTo: this.getErrorUrl(LoginError.FAILED), sessionToken: null };
    }
  }

  async logout(token: string | null): Promise<LogoutResult> {
    const homeUrl = new URL('/', this.webUrl).href;
    const idToken = token && (await this.sessionsService.delete(token));
    if (!idToken) return { redirectTo: homeUrl };
    try {
      return { redirectTo: await this.iamClient.getLogoutUrl(idToken) };
    } catch (error) {
      this.logger.error(error);
      return { redirectTo: homeUrl };
    }
  }

  getErrorUrl(error: LoginError): string {
    const url = new URL('/login', this.webUrl);
    url.searchParams.set('error', error);
    return url.href;
  }

  me({ userId, departmentId }: SessionUser): Promise<UserWithRelations> {
    return this.usersService.get(departmentId, userId);
  }

  saveSetting({ userId, departmentId }: SessionUser, setting: UserSetting): Promise<UserWithRelations> {
    return this.usersService.saveSetting(departmentId, userId, setting);
  }

  // Only a page of the web app, so `next` cannot send the user to another site.
  private toLocalUrl(next = '/system'): string {
    const url = URL.canParse(next, this.webUrl) ? new URL(next, this.webUrl) : null;
    return url?.origin === this.webUrl && url.href.length <= NEXT_MAX_LENGTH
      ? url.href
      : new URL('/system', this.webUrl).href;
  }
}
