import { Body, Controller, Get, HttpCode, HttpStatus, Post, Put, Res } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SESSION_COOKIE } from '@tomato/constants';
import type { CookieOptions, Response } from 'express';
import { UserSettingDto } from '../users/dto/user-setting.dto';
import type { UserWithRelations } from '../users/users.types';
import { SESSION_MAX_AGE_MS } from './auth.constants';
import { AuthService } from './auth.service';
import type { SessionUser } from './auth.types';
import { CurrentUser } from './current-user.decorator';
import { LoginDto } from './dto/login.dto';
import { IsPublic } from './is-public.decorator';

const sessionCookieOptions: CookieOptions = { httpOnly: true, sameSite: 'lax', path: '/' };

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @IsPublic()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Connect as the user with this email (no password)' })
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) response: Response): Promise<UserWithRelations> {
    const { token, user } = await this.authService.login(dto.email);
    response.cookie(SESSION_COOKIE, token, { ...sessionCookieOptions, maxAge: SESSION_MAX_AGE_MS });
    return user;
  }

  @Post('logout')
  @IsPublic()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Clear the session cookie' })
  logout(@Res({ passthrough: true }) response: Response): void {
    response.clearCookie(SESSION_COOKIE, sessionCookieOptions);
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
