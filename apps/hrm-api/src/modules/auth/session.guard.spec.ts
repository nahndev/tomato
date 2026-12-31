import { type ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { describe, expect, it } from 'vitest';
import type { SessionsService } from '../sessions/sessions.service';
import { SESSION_COOKIE } from './auth.constants';
import type { AuthRequest } from './auth.types';
import { IsPublic } from './is-public.decorator';
import { SessionGuard } from './session.guard';

const IDENTITY = { accountId: 'account-1', email: 'ada@tomato.dev' };
const sessions = { authenticate: async (token: string) => (token === 'valid-token' ? IDENTITY : null) };
const guard = new SessionGuard(new Reflector(), sessions as unknown as SessionsService);

class RoutesController {
  guarded() {}
}

@IsPublic()
class PublicController {
  guarded() {}
}

function call(target: typeof RoutesController, cookie?: string) {
  const request = { cookies: cookie ? { [SESSION_COOKIE]: cookie } : {} } as unknown as AuthRequest;
  const context = {
    getClass: () => target,
    getHandler: () => target.prototype.guarded,
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
  return { request, run: () => guard.canActivate(context) };
}

describe('SessionGuard', () => {
  it('lets public routes through without a session', async () => {
    expect(await call(PublicController).run()).toBe(true);
  });

  it('attaches the account of a valid session', async () => {
    const { request, run } = call(RoutesController, 'valid-token');
    expect(await run()).toBe(true);
    expect(request.user).toEqual(IDENTITY);
  });

  it.each([undefined, 'unknown-token'])('rejects the cookie %s', async (cookie) => {
    await expect(call(RoutesController, cookie).run()).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
