import { type ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AccountRole } from '../accounts/accounts.constants';
import { AccountsController } from '../accounts/accounts.controller';
import { PasswordLinksController } from '../accounts/password-links.controller';
import type { AccountsService } from '../accounts/accounts.service';
import { ClientsController } from '../clients/clients.controller';
import { MeController } from '../me/me.controller';
import type { OauthProviderService } from '../oauth/oauth-provider.service';
import type { AuthRequest } from './auth.types';
import { SessionGuard } from './session.guard';

describe('SessionGuard', () => {
  const findSession = vi.fn();
  const touchSession = vi.fn();
  const findActive = vi.fn();
  const guard = new SessionGuard(
    new Reflector(),
    { findSession, touchSession } as unknown as OauthProviderService,
    { findActive } as unknown as AccountsService,
  );

  function call(target: { prototype: object }, handler: string) {
    const request = {} as AuthRequest;
    const context = {
      getClass: () => target,
      getHandler: () => (target.prototype as Record<string, object>)[handler],
      switchToHttp: () => ({ getRequest: () => request, getResponse: () => ({}) }),
    } as unknown as ExecutionContext;
    return { request, result: guard.canActivate(context) };
  }

  beforeEach(() => {
    touchSession.mockReset();
    findSession.mockResolvedValue({ accountId: 'a', uid: 'session-1' });
    findActive.mockResolvedValue({ id: 'a', role: AccountRole.MEMBER });
  });

  it('attaches the account and session', async () => {
    const { request, result } = call(MeController, 'get');
    expect(await result).toBe(true);
    expect(request.current).toEqual({ account: { id: 'a', role: AccountRole.MEMBER }, sessionUid: 'session-1' });
    expect(touchSession).toHaveBeenCalledWith({ accountId: 'a', uid: 'session-1' });
  });

  it('refuses a request without a session, or whose account is disabled', async () => {
    findActive.mockResolvedValue(null);
    await expect(call(MeController, 'get').result).rejects.toBeInstanceOf(UnauthorizedException);
    findSession.mockResolvedValue(null);
    await expect(call(MeController, 'get').result).rejects.toBeInstanceOf(UnauthorizedException);
    expect(touchSession).not.toHaveBeenCalled();
  });

  it.each(['list', 'create', 'update', 'createPasswordLink'])('keeps accounts.%s for admins', async (handler) => {
    await expect(call(AccountsController, handler).result).rejects.toBeInstanceOf(ForbiddenException);
    findActive.mockResolvedValue({ id: 'a', role: AccountRole.ADMIN });
    expect(await call(AccountsController, handler).result).toBe(true);
  });

  it.each(['list', 'create', 'update', 'renewSecret', 'remove'])('keeps clients.%s for admins', async (handler) => {
    await expect(call(ClientsController, handler).result).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('lets public routes through', async () => {
    findSession.mockResolvedValue(null);
    expect(await call(PasswordLinksController, 'redeem').result).toBe(true);
  });
});
