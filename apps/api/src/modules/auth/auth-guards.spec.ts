import { type CanActivate, Controller, type ExecutionContext, Get, UnauthorizedException } from '@nestjs/common';
import { GUARDS_METADATA } from '@nestjs/common/constants';
import type { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { INTERNAL_KEY_HEADER, SESSION_COOKIE } from '@tomato/constants';
import { describe, expect, it } from 'vitest';
import type { Env } from '../../config';
import type { AuthRequest } from './auth.types';
import { InternalStrategy } from './internal.strategy';
import { IsInternal } from './is-internal.decorator';
import { IsPublic } from './is-public.decorator';
import { SessionAuthGuard } from './session-auth.guard';
import { SessionStrategy } from './session.strategy';

const ENV = {
  AUTH_SECRET: 'a-test-secret-of-at-least-32-chars!!',
  INTERNAL_API_KEY: 'internal-key-for-tests',
} as Env;
const config = { get: (key: keyof Env) => ENV[key] } as unknown as ConfigService<Env, true>;
new SessionStrategy(config);
new InternalStrategy(config);

@Controller()
class RoutesController {
  @Get() guarded() {}
  @Get() @IsInternal() internal() {}
}

@Controller()
@IsPublic()
class PublicController {
  @Get() health() {}
}

const globalGuard = new SessionAuthGuard(new Reflector());
const sign = (secret = ENV.AUTH_SECRET, expiresIn = 60) =>
  new JwtService({ secret }).signAsync({ sub: 'user-1', departmentId: 'department-1' }, { expiresIn });

// Runs the guards in Nest's order: the global guard, then those the route attaches with `@UseGuards`.
function call(
  target: new () => object,
  handler: string,
  { cookie, internalKey }: { cookie?: string; internalKey?: string } = {},
) {
  const request = {
    headers: {},
    cookies: cookie ? { [SESSION_COOKIE]: cookie } : {},
    header: (name: string) => (name === INTERNAL_KEY_HEADER ? internalKey : undefined),
  } as unknown as AuthRequest;
  const method = (target.prototype as Record<string, object>)[handler];
  const context = {
    getType: () => 'http',
    getClass: () => target,
    getHandler: () => method,
    switchToHttp: () => ({ getRequest: () => request, getResponse: () => ({}) }),
  } as unknown as ExecutionContext;
  const routeGuards: (new () => CanActivate)[] = [
    ...(Reflect.getMetadata(GUARDS_METADATA, target) ?? []),
    ...(Reflect.getMetadata(GUARDS_METADATA, method) ?? []),
  ];
  const run = async () => {
    for (const guard of [globalGuard, ...routeGuards.map((Guard) => new Guard())]) {
      if (!(await guard.canActivate(context))) return false;
    }
    return true;
  };
  return { request, run };
}

describe('auth guards', () => {
  it('let public routes through without credentials', async () => {
    expect(await call(PublicController, 'health').run()).toBe(true);
  });

  describe('session routes', () => {
    it('attach the user from a valid session cookie', async () => {
      const { request, run } = call(RoutesController, 'guarded', { cookie: await sign() });
      expect(await run()).toBe(true);
      expect(request.user).toEqual({ userId: 'user-1', departmentId: 'department-1' });
    });

    it('reject a missing, forged or expired cookie', async () => {
      const forged = await sign('another-secret-of-at-least-32-chars!');
      const expired = await sign(ENV.AUTH_SECRET, -1);
      for (const cookie of [undefined, 'not-a-token', forged, expired]) {
        await expect(call(RoutesController, 'guarded', { cookie }).run()).rejects.toBeInstanceOf(
          UnauthorizedException,
        );
      }
    });

    it('reject the internal key', async () => {
      await expect(
        call(RoutesController, 'guarded', { internalKey: ENV.INTERNAL_API_KEY }).run(),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });
  });

  describe('internal routes', () => {
    it('let the internal key through without a user', async () => {
      const { request, run } = call(RoutesController, 'internal', { internalKey: ENV.INTERNAL_API_KEY });
      expect(await run()).toBe(true);
      expect(request.isInternalCall).toBe(true);
      expect(request.user).toBeUndefined();
    });

    it('reject a wrong key or a session cookie', async () => {
      await expect(
        call(RoutesController, 'internal', { internalKey: 'wrong-key-for-tests!!' }).run(),
      ).rejects.toBeInstanceOf(UnauthorizedException);
      await expect(call(RoutesController, 'internal', { cookie: await sign() }).run()).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
    });
  });
});
