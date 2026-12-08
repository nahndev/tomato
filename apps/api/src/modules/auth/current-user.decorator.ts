import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { AuthRequest, SessionUser } from './auth.types';

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): SessionUser | undefined =>
    context.switchToHttp().getRequest<AuthRequest>().user,
);
