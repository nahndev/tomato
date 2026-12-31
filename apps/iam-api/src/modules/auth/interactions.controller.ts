import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Redirect, Req, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import type { Env } from '../../config.schema';
import type { LoginResult } from './auth.types';
import { LoginDto } from './dto/login.dto';
import { IsPublic } from './is-public.decorator';
import { LoginService } from './login.service';

@ApiTags('interactions')
@IsPublic()
@Controller('interactions')
export class InteractionsController {
  constructor(
    private readonly loginService: LoginService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  @Get(':uid')
  @Redirect(undefined, HttpStatus.SEE_OTHER)
  @ApiOperation({ summary: 'Send the browser to the login page' })
  open(@Param('uid') uid: string) {
    const url = new URL('/login', this.config.get('IAM_ISSUER', { infer: true }));
    url.searchParams.set('interaction', uid);
    return { url: url.href };
  }

  @Post(':uid/login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Log in; the browser must then open `redirectTo`' })
  login(
    @Param('uid') _uid: string,
    @Body() dto: LoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<LoginResult> {
    return this.loginService.login(dto, request, response);
  }
}
