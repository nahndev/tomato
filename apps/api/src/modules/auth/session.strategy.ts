import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { SESSION_COOKIE } from '@tomato/constants';
import type { Request } from 'express';
import { Strategy } from 'passport-jwt';
import type { Env } from '../../config';
import { AuthStrategy } from './auth.constants';
import type { SessionPayload, SessionUser } from './auth.types';

function getSessionToken(request: Request): string | null {
  const token: unknown = request.cookies?.[SESSION_COOKIE];
  return typeof token === 'string' ? token : null;
}

@Injectable()
export class SessionStrategy extends PassportStrategy(Strategy, AuthStrategy.SESSION) {
  constructor(config: ConfigService<Env, true>) {
    super({
      jwtFromRequest: getSessionToken,
      secretOrKey: config.get('AUTH_SECRET', { infer: true }),
      algorithms: ['HS256'],
    });
  }

  validate({ sub, departmentId }: SessionPayload): SessionUser {
    return { userId: sub, departmentId };
  }
}
