import { Body, Controller, Get, HttpCode, HttpStatus, Post, Put, Query, Req, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { LoginError, SESSION_COOKIE } from '@tomato/constants';
import type { CookieOptions, Request, Response } from 'express';
import type { Env } from '../../config';
import { IamClient } from '../sessions/iam.client';
import { SESSION_MAX_AGE_MS } from '../sessions/sessions.constants';
import { UserSettingDto } from '../users/dto/user-setting.dto';
import type { UserWithRelations } from '../users/users.types';
import { LOGIN_COOKIE_PREFIX, LOGIN_MAX_AGE_MS } from './auth.constants';
import { AuthService } from './auth.service';
import type { LogoutResult, SessionUser } from './auth.types';
import { getCookie } from './auth.utils';
import { CurrentUser } from './current-user.decorator';
import { LoginQueryDto } from './dto/login-query.dto';
import { IsPublic } from './is-public.decorator';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  private readonly sessionCookie: CookieOptions;
  private readonly loginCookie: CookieOptions;

  constructor(
    private readonly authService: AuthService,
    iamClient: IamClient,
    config: ConfigService<Env, true>,
  ) {
    const secure = config.get('WEB_URL', { infer: true }).startsWith('https:');
    this.sessionCookie = { httpOnly: true, sameSite: 'lax', secure, path: '/' };
    this.loginCookie = { ...this.sessionCookie, path: iamClient.redirectUri.pathname };
  }

  @Get('login')
  @IsPublic()
  @ApiOperation({ summary: 'Redirect the browser to the IAM login' })
  async login(@Query() query: LoginQueryDto, @Res() response: Response): Promise<void> {
    const login = await this.authService.startLogin(query);
    if (!login) return response.redirect(this.authService.getErrorUrl(LoginError.FAILED));
    response.cookie(`${LOGIN_COOKIE_PREFIX}${login.state}`, login.cookie, {
      ...this.loginCookie,
      maxAge: LOGIN_MAX_AGE_MS,
    });
    response.redirect(login.url);
  }

  @Get('callback')
  @IsPublic()
  @ApiOperation({ summary: 'Open the session when the browser comes back from IAM' })
  async callback(@Req() request: Request, @Res() response: Response): Promise<void> {
    const { search, searchParams } = new URL(request.originalUrl, 'http://localhost');
    const state = searchParams.get('state') ?? '';
    const cookieName = `${LOGIN_COOKIE_PREFIX}${state}`;
    const cookie = getCookie(request, cookieName);
    const { redirectTo, sessionToken } = await this.authService.finishLogin(
      search,
      state,
      cookie,
      getCookie(request, SESSION_COOKIE),
    );
    if (cookie) response.clearCookie(cookieName, this.loginCookie);
    if (sessionToken) {
      response.cookie(SESSION_COOKIE, sessionToken, { ...this.sessionCookie, maxAge: SESSION_MAX_AGE_MS });
    }
    response.redirect(redirectTo);
  }

  @Post('logout')
  @IsPublic()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'End the session; the browser must then open `redirectTo` to log out of IAM' })
  async logout(@Req() request: Request, @Res({ passthrough: true }) response: Response): Promise<LogoutResult> {
    response.clearCookie(SESSION_COOKIE, this.sessionCookie);
    return this.authService.logout(getCookie(request, SESSION_COOKIE));
  }

  @Get('me')
  @ApiOperation({ summary: 'The connected user' })
  me(@CurrentUser() session: SessionUser): Promise<UserWithRelations> {
    return this.authService.me(session);
  }

  @Put('me/setting')
  @ApiOperation({ summary: 'Save the setting of the connected user' })
  saveSetting(@CurrentUser() session: SessionUser, @Body() dto: UserSettingDto): Promise<UserWithRelations> {
    return this.authService.saveSetting(session, dto);
  }
}
