import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { AccountsService } from '../accounts/accounts.service';
import type { CurrentSession } from '../auth/auth.types';
import { LoginAttemptsService } from '../login-attempts/login-attempts.service';
import { OauthPayloadsRepository } from '../oauth-payloads/oauth-payloads.repository';
import type { ChangePasswordDto } from './dto/change-password.dto';
import type { MySession } from './me.types';

@Injectable()
export class MeService {
  constructor(
    private readonly accountsService: AccountsService,
    private readonly loginAttempts: LoginAttemptsService,
    private readonly payloads: OauthPayloadsRepository,
  ) {}

  async changePassword(
    { account, sessionUid }: CurrentSession,
    { currentPassword, newPassword }: ChangePasswordDto,
    ip: string,
  ): Promise<void> {
    await this.loginAttempts.start(account.email, ip);
    if (!(await this.accountsService.authenticate(account.email, currentPassword))) throw new ForbiddenException();
    await this.loginAttempts.succeed(account.email, ip);
    await this.accountsService.changePassword(account.id, newPassword, sessionUid);
  }

  async listSessions({ account, sessionUid }: CurrentSession): Promise<MySession[]> {
    const sessions = await this.payloads.listSessions(account.id);
    return sessions.map((session) => ({ ...session, isCurrent: session.id === sessionUid }));
  }

  async revokeSession({ account }: CurrentSession, id: string): Promise<void> {
    if (!(await this.payloads.deleteSession(account.id, id))) throw new NotFoundException();
  }
}
