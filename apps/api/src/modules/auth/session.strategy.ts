import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { SESSION_COOKIE } from '@tomato/constants';
import type { Request } from 'express';
import { Strategy } from 'passport-custom';
import { SessionsService } from '../sessions/sessions.service';
import { AuthStrategy } from './auth.constants';
import type { SessionUser } from './auth.types';
import { getCookie } from './auth.utils';

@Injectable()
export class SessionStrategy extends PassportStrategy(Strategy, AuthStrategy.SESSION) {
  constructor(private readonly sessionsService: SessionsService) {
    super();
  }

  async validate(request: Request): Promise<SessionUser | null> {
    const token = getCookie(request, SESSION_COOKIE);
    return token ? this.sessionsService.authenticate(token) : null;
  }
}
