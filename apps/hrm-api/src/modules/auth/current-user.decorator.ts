import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { IamIdentity } from '../sessions/sessions.types';
import type { AuthRequest } from './auth.types';

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): IamIdentity | undefined =>
    context.switchToHttp().getRequest<AuthRequest>().user,
);
