import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Response } from 'express';
import { AccountRole } from '../accounts/accounts.constants';
import { AccountsService } from '../accounts/accounts.service';
import { OauthProviderService } from '../oauth/oauth-provider.service';
import { IS_ADMIN_KEY, IS_PUBLIC_KEY } from './auth.constants';
import type { AuthRequest } from './auth.types';

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly oauthProvider: OauthProviderService,
    private readonly accountsService: AccountsService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (this.hasFlag(context, IS_PUBLIC_KEY)) return true;
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const session = await this.oauthProvider.findSession(request, context.switchToHttp().getResponse<Response>());
    const account = session && (await this.accountsService.findActive(session.accountId));
    if (!account) throw new UnauthorizedException();
    await this.oauthProvider.touchSession(session);
    if (this.hasFlag(context, IS_ADMIN_KEY) && account.role !== AccountRole.ADMIN) throw new ForbiddenException();
    request.current = { account, sessionUid: session.uid };
    return true;
  }

  private hasFlag(context: ExecutionContext, key: string) {
    return this.reflector.getAllAndOverride<boolean>(key, [context.getHandler(), context.getClass()]) ?? false;
  }
}
