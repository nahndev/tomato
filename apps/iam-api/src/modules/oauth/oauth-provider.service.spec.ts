import type { ConfigService } from '@nestjs/config';
import express from 'express';
import { createHash, generateKeyPairSync } from 'node:crypto';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { hashSecret } from '../../common';
import type { Env } from '../../config.schema';
import type { OauthPayload } from '../../generated/prisma/client';
import type { AccountsService } from '../accounts/accounts.service';
import type { ClientsRepository } from '../clients/clients.repository';
import { SESSION_MODEL } from '../oauth-payloads/oauth-payloads.constants';
import type { OauthPayloadsRepository } from '../oauth-payloads/oauth-payloads.repository';
import type { SavedPayload } from '../oauth-payloads/oauth-payloads.types';
import { OauthProviderService } from './oauth-provider.service';
import { OauthResponseType } from './oauth.constants';

const ISSUER = 'http://iam.test';
const REDIRECT_URI = 'http://web.test/callback';
const SECRET = 'the-secret-of-the-web-client';
const VERIFIER = 'v'.repeat(43);

const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const env = {
  IAM_ISSUER: ISSUER,
  IAM_COOKIE_KEYS: ['a-cookie-key-of-at-least-32-chars!!'],
  IAM_SIGNING_KEYS: [{ ...privateKey.export({ format: 'jwk' }), kty: 'RSA', alg: 'RS256', use: 'sig' }],
} as Env;

const client = {
  name: 'Client',
  secretHash: null,
  redirectUris: [REDIRECT_URI],
  postLogoutRedirectUris: [],
  responseType: OauthResponseType.CODE,
};
const clients = [
  { ...client, id: 'web', secretHash: hashSecret(SECRET) },
  { ...client, id: 'account', responseType: OauthResponseType.NONE },
];

describe('OauthProviderService', () => {
  const rows = new Map<string, SavedPayload & { consumedAt: Date | null }>();
  const deleteWhere = (isMatching: (row: SavedPayload) => boolean) => {
    for (const [key, row] of rows) if (isMatching(row)) rows.delete(key);
  };
  const payloads = {
    save: async (row) => void rows.set(`${row.model}:${row.id}`, { ...row, consumedAt: null }),
    find: async (model, id) => (rows.get(`${model}:${id}`) as unknown as OauthPayload) ?? null,
    findSession: async (uid) =>
      ([...rows.values()].find((row) => row.model === SESSION_MODEL && row.sessionUid === uid) as unknown as
        | OauthPayload
        | undefined) ?? null,
    consume: async (model, id) => {
      const row = rows.get(`${model}:${id}`);
      if (!row || row.consumedAt) return false;
      row.consumedAt = new Date();
      return true;
    },
    delete: async (model, id) => void rows.delete(`${model}:${id}`),
    deleteByGrant: async (model, grantId) => deleteWhere((row) => row.model === model && row.grantId === grantId),
  } as Partial<OauthPayloadsRepository> as OauthPayloadsRepository;

  const service = new OauthProviderService(
    { findActive: async (id: string) => ({ id, email: `${id}@tomato.com` }) } as unknown as AccountsService,
    payloads,
    { findById: async (id: string) => clients.find((item) => item.id === id) ?? null } as ClientsRepository,
    { get: (key: keyof Env) => env[key] } as unknown as ConfigService<Env, true>,
  );

  let server: Server;
  let origin: string;
  let cookies: Map<string, string>;

  beforeAll(async () => {
    const app = express();
    app.use(service.createMiddleware());
    app.post('/rest/interactions/:uid/login', async (request, response) => {
      await service.assertLoginInteraction(request, response);
      response.json({ redirectTo: await service.finishLogin(request, response, 'user-1') });
    });
    await new Promise<void>((resolve) => {
      server = app.listen(0, () => resolve());
    });
    origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(() => server.close());
  beforeEach(() => {
    rows.clear();
    cookies = new Map();
  });

  async function open(url: string, method = 'GET') {
    const { pathname, search } = new URL(url, ISSUER);
    const cookie = [...cookies].map(([name, value]) => `${name}=${value}`).join('; ');
    const response = await fetch(`${origin}${pathname}${search}`, { method, redirect: 'manual', headers: { cookie } });
    for (const header of response.headers.getSetCookie()) {
      const [, name, value] = /^([^=]+)=([^;]*)/.exec(header) ?? [];
      cookies.set(name, value);
    }
    return { status: response.status, location: response.headers.get('location') ?? '', text: await response.text() };
  }

  function authorize(params: Record<string, string> = {}) {
    const query = new URLSearchParams({
      client_id: 'web',
      response_type: 'code',
      scope: 'openid email',
      redirect_uri: REDIRECT_URI,
      code_challenge: createHash('sha256').update(VERIFIER).digest('base64url'),
      code_challenge_method: 'S256',
      ...params,
    });
    return open(`/oauth/authorize?${query}`);
  }

  async function requestToken(params: Record<string, string>, secret = SECRET) {
    const response = await fetch(`${origin}/oauth/token`, {
      method: 'POST',
      headers: { authorization: `Basic ${Buffer.from(`web:${secret}`).toString('base64')}` },
      body: new URLSearchParams(params),
    });
    return { status: response.status, body: (await response.json()) as Record<string, string> };
  }

  async function logIn() {
    const { location } = await authorize();
    const { text } = await open(`${location}/login`, 'POST');
    const { redirectTo } = JSON.parse(text) as { redirectTo: string };
    const code = new URL((await open(redirectTo)).location).searchParams.get('code') ?? '';
    return requestToken({
      grant_type: 'authorization_code',
      code,
      redirect_uri: REDIRECT_URI,
      code_verifier: VERIFIER,
    });
  }

  const refresh = (token: string) => requestToken({ grant_type: 'refresh_token', refresh_token: token });

  it('refuses an unknown client or redirect uri without redirecting', async () => {
    for (const [name, value] of [['client_id', 'unknown'], ['redirect_uri', `${REDIRECT_URI}/other`]]) {
      expect(await authorize({ [name]: value })).toMatchObject({ status: 400, location: '' });
    }
  });

  it('issues tokens after a login and rotates the refresh token', async () => {
    const { status, body } = await logIn();
    expect(status).toBe(200);
    const claims = JSON.parse(Buffer.from(body.id_token.split('.')[1], 'base64url').toString()) as object;
    expect(claims).toMatchObject({ iss: ISSUER, sub: 'user-1', email: 'user-1@tomato.com' });

    const refreshed = await refresh(body.refresh_token);
    expect(refreshed.status).toBe(200);
    expect(refreshed.body.refresh_token).not.toBe(body.refresh_token);
    expect((await refresh(body.refresh_token)).body.error).toBe('invalid_grant');
  });

  it('refuses a wrong client secret', async () => {
    const { status } = await requestToken({ grant_type: 'refresh_token', refresh_token: 'any' }, 'wrong');
    expect(status).toBe(401);
  });

  it('does not ask a second client to log in again', async () => {
    await logIn();
    const { location } = await authorize({ client_id: 'account', response_type: 'none' });
    expect(location.startsWith(REDIRECT_URI)).toBe(true);
    expect(new URL(location).searchParams.has('code')).toBe(false);
  });

  it('refuses to refresh once the session is deleted', async () => {
    const { body } = await logIn();
    deleteWhere((row) => row.model === SESSION_MODEL);
    expect((await refresh(body.refresh_token)).body.error).toBe('invalid_grant');
  });
});
