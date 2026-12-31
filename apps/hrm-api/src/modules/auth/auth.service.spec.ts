import type { ConfigService } from '@nestjs/config';
import { Logger, ServiceUnavailableException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Env } from '../../config.schema';
import type { IamClient } from '../sessions/iam.client';
import type { SessionsService } from '../sessions/sessions.service';
import type { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

const WEB_URL = 'https://hrm.test';
const CHECKS = { state: 'state-1', nonce: 'nonce-1', codeVerifier: 'verifier-1' };
const IDENTITY = { accountId: 'account-1', email: 'ada@tomato.dev' };
const TOKENS = { refreshToken: 'refresh-1', accessExpiresAt: new Date() };

const iamClient = { startLogin: vi.fn(), finishLogin: vi.fn() };
const sessions = { create: vi.fn(), delete: vi.fn() };
const users = { linkAccount: vi.fn() };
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
    sessions.create.mockResolvedValue('session-token');
  });

  it('remembers the page to open, only on the HRM', async () => {
    expect(await getNext('/departments/1?page=2#a')).toBe(`${WEB_URL}/departments/1?page=2#a`);
    for (const next of [undefined, 'https://evil.test/', '//evil.test', '/\\evil.test', 'javascript:alert(1)', '/a'.repeat(1500)]) {
      expect(await getNext(next)).toBe(`${WEB_URL}/`);
    }
  });

  it('opens a session and replaces the previous one', async () => {
    const cookie = JSON.stringify({ ...CHECKS, next: `${WEB_URL}/departments/1` });
    expect(await service.finishLogin('?code=1', CHECKS.state, cookie, 'old-token')).toEqual({
      redirectTo: `${WEB_URL}/departments/1`,
      sessionToken: 'session-token',
    });
    expect(iamClient.finishLogin).toHaveBeenCalledWith('?code=1', CHECKS);
    expect(users.linkAccount).toHaveBeenCalledWith(IDENTITY);
    expect(sessions.create).toHaveBeenCalledWith(IDENTITY, TOKENS);
    expect(sessions.delete).toHaveBeenCalledWith('old-token');
  });

  it('does not trust the page of the login cookie', async () => {
    const cookie = JSON.stringify({ ...CHECKS, next: 'https://evil.test/' });
    expect((await service.finishLogin('', CHECKS.state, cookie, null)).redirectTo).toBe(`${WEB_URL}/`);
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
      redirectTo: `${WEB_URL}/rest/auth/login?retry=true`,
      sessionToken: null,
    });
    expect(iamClient.finishLogin).not.toHaveBeenCalled();

    await service.startLogin({ retry: 'true' });
    expect(iamClient.startLogin).toHaveBeenCalledWith({ isSwitchingAccount: false, statePrefix: 'retry-' });
  });

  it('ends only the session of the app', async () => {
    await service.logout('token');
    await service.logout(null);
    expect(sessions.delete).toHaveBeenCalledExactlyOnceWith('token');
  });

  it('returns nothing when IAM is down', async () => {
    iamClient.startLogin.mockRejectedValue(new ServiceUnavailableException());
    expect(await service.startLogin({})).toBeNull();
  });
});
