import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { AuthRequest, CurrentSession } from './auth.types';

export const CurrentAccount = createParamDecorator(
  (_data: unknown, context: ExecutionContext): CurrentSession | undefined =>
    context.switchToHttp().getRequest<AuthRequest>().current,
);
