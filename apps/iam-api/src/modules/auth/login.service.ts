import { Injectable, UnauthorizedException } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AccountsService } from '../accounts/accounts.service';
import { LoginAttemptsService } from '../login-attempts/login-attempts.service';
import { OauthProviderService } from '../oauth/oauth-provider.service';
import type { LoginResult } from './auth.types';
import type { LoginDto } from './dto/login.dto';

@Injectable()
export class LoginService {
  constructor(
    private readonly accountsService: AccountsService,
    private readonly loginAttempts: LoginAttemptsService,
    private readonly oauthProvider: OauthProviderService,
  ) {}

  async login({ email, password }: LoginDto, request: Request, response: Response): Promise<LoginResult> {
    await this.oauthProvider.assertLoginInteraction(request, response);
    const ip = request.ip ?? '';
    await this.loginAttempts.start(email, ip);
    const accountId = await this.accountsService.authenticate(email, password);
    if (!accountId) throw new UnauthorizedException();
    await this.loginAttempts.succeed(email, ip);
    return { redirectTo: await this.oauthProvider.finishLogin(request, response, accountId) };
  }
}
