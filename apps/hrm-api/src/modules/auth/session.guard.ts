import { type CanActivate, type ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { SessionsService } from '../sessions/sessions.service';
import { IS_PUBLIC_KEY, SESSION_COOKIE } from './auth.constants';
import type { AuthRequest } from './auth.types';
import { getCookie } from './auth.utils';

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessionsService: SessionsService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const token = getCookie(request, SESSION_COOKIE);
    const user = token && (await this.sessionsService.authenticate(token));
    if (!user) throw new UnauthorizedException();
    request.user = user;
    return true;
  }
}
