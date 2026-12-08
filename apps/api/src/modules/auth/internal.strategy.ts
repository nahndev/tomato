import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { INTERNAL_KEY_HEADER } from '@tomato/constants';
import type { Request } from 'express';
import { timingSafeEqual } from 'node:crypto';
import { Strategy } from 'passport-custom';
import type { Env } from '../../config';
import { AuthStrategy } from './auth.constants';

function isSameSecret(value: string | undefined, secret: string) {
  if (!value || value.length !== secret.length) return false;
  return timingSafeEqual(Buffer.from(value), Buffer.from(secret));
}

@Injectable()
export class InternalStrategy extends PassportStrategy(Strategy, AuthStrategy.INTERNAL) {
  constructor(private readonly config: ConfigService<Env, true>) {
    super();
  }

  validate(request: Request): boolean {
    return isSameSecret(request.header(INTERNAL_KEY_HEADER), this.config.get('INTERNAL_API_KEY', { infer: true }));
  }
}
