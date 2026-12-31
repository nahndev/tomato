import type { ConfigService } from '@nestjs/config';
import { Logger, ServiceUnavailableException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Env } from '../../config';
import type { IamClient } from '../sessions/iam.client';
import type { SessionsService } from '../sessions/sessions.service';
import type { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

const WEB_URL = 'https://web.test';
const CHECKS = { state: 'state-1', nonce: 'nonce-1', codeVerifier: 'verifier-1' };
const IDENTITY = { accountId: 'account-1', email: 'ada@tomato.dev' };
const TOKENS = { refreshToken: 'refresh-1', idToken: 'id-1', accessExpiresAt: new Date() };

const iamClient = { startLogin: vi.fn(), finishLogin: vi.fn(), getLogoutUrl: vi.fn() };
const sessions = { create: vi.fn(), delete: vi.fn() };
const users = { findByAccount: vi.fn() };
const config = { get: () => WEB_URL } as unknown as ConfigService<Env, true>;

describe('AuthService', () => {
  const service = new AuthService(
    users as unknown as UsersService,
    sessions as unknown as SessionsService,
    iamClient as unknown as IamClient,
    config,
  );
  const getNext = async (next?: string) => {
    const login = await service.startLogin({ next });
    return (JSON.parse(login?.cookie ?? '{}') as { next: string }).next;
  };

  beforeEach(() => {
    vi.resetAllMocks();
    Logger.overrideLogger(false);
    iamClient.startLogin.mockResolvedValue({ ...CHECKS, url: 'https://iam.test/oauth/authorize' });
    iamClient.finishLogin.mockResolvedValue({ identity: IDENTITY, tokens: TOKENS });
    iamClient.getLogoutUrl.mockImplementation(async (idToken: string) => `https://iam.test/logout?${idToken}`);
    users.findByAccount.mockResolvedValue({ id: 'user-1' });
    sessions.create.mockResolvedValue('session-token');
  });

  it('remembers the page to open, only on the web app', async () => {
    expect(await getNext('/todos?user=1#a')).toBe(`${WEB_URL}/todos?user=1#a`);
    for (const next of [undefined, 'https://evil.test/', '//evil.test', '/\\evil.test', 'javascript:alert(1)', '/a'.repeat(1500)]) {
      expect(await getNext(next)).toBe(`${WEB_URL}/system`);
    }
  });

  it('opens a session and replaces the previous one', async () => {
    const cookie = JSON.stringify({ ...CHECKS, next: `${WEB_URL}/todos` });
    expect(await service.finishLogin('?code=1', CHECKS.state, cookie, 'old-token')).toEqual({
      redirectTo: `${WEB_URL}/todos`,
      sessionToken: 'session-token',
    });
    expect(iamClient.finishLogin).toHaveBeenCalledWith('?code=1', CHECKS);
    expect(users.findByAccount).toHaveBeenCalledWith(IDENTITY.accountId, IDENTITY.email);
    expect(sessions.create).toHaveBeenCalledWith('user-1', TOKENS);
    expect(sessions.delete).toHaveBeenCalledWith('old-token');
  });

  it('does not trust the page of the login cookie', async () => {
    const cookie = JSON.stringify({ ...CHECKS, next: 'https://evil.test/' });
    expect((await service.finishLogin('', CHECKS.state, cookie, null)).redirectTo).toBe(`${WEB_URL}/system`);
  });

  it('refuses a login that this browser did not start', async () => {
    for (const [state, cookie] of [['retry-1', null], [CHECKS.state, 'not json'], [CHECKS.state, '{}']] as const) {
      expect(await service.finishLogin('?code=1', state, cookie, 'old-token')).toEqual({
        redirectTo: `${WEB_URL}/login?error=failed`,
        sessionToken: null,
      });
    }
    expect(iamClient.finishLogin).not.toHaveBeenCalled();
    expect(sessions.delete).not.toHaveBeenCalled();
  });

  it('starts again once when the login cookie is missing', async () => {
    expect(await service.finishLogin('?code=1', CHECKS.state, null, 'old-token')).toEqual({
      redirectTo: `${WEB_URL}/rest/core/auth/login?retry=true`,
      sessionToken: null,
    });
    expect(iamClient.finishLogin).not.toHaveBeenCalled();

    await service.startLogin({ retry: 'true' });
    expect(iamClient.startLogin).toHaveBeenCalledWith({ isSwitchingAccount: false, statePrefix: 'retry-' });
  });

  it('opens no session for an account without a user', async () => {
    users.findByAccount.mockResolvedValue(null);
    const cookie = JSON.stringify({ ...CHECKS, next: `${WEB_URL}/` });
    expect(await service.finishLogin('?code=1', CHECKS.state, cookie, null)).toEqual({
      redirectTo: `${WEB_URL}/login?error=no-access`,
      sessionToken: null,
    });
    expect(sessions.create).not.toHaveBeenCalled();
  });

  it('logs out of IAM too, and still logs out when IAM is down', async () => {
    sessions.delete.mockResolvedValue('id-1');
    expect(await service.logout('token')).toEqual({ redirectTo: 'https://iam.test/logout?id-1' });
    iamClient.getLogoutUrl.mockRejectedValue(new ServiceUnavailableException());
    expect(await service.logout('token')).toEqual({ redirectTo: `${WEB_URL}/` });
    expect(sessions.delete).toHaveBeenCalledTimes(2);
    expect(await service.logout(null)).toEqual({ redirectTo: `${WEB_URL}/` });
  });

  it('returns nothing when IAM is down', async () => {
    iamClient.startLogin.mockRejectedValue(new ServiceUnavailableException());
    expect(await service.startLogin({})).toBeNull();
  });
});
