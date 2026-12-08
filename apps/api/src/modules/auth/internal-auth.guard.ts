import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthStrategy } from './auth.constants';
import type { AuthRequest } from './auth.types';

// An internal call has no user: flag the request instead of filling `request.user`.
@Injectable()
export class InternalAuthGuard extends AuthGuard(AuthStrategy.INTERNAL) {
  getAuthenticateOptions() {
    return { property: 'isInternalCall' satisfies keyof AuthRequest };
  }
}
