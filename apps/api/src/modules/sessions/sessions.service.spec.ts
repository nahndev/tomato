import { ServiceUnavailableException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Env } from '../../config';
import type { Session } from '../../generated/prisma/client';
import type { IamClient } from './iam.client';
import { SESSION_MAX_AGE_MS, SESSION_WATCH_INTERVAL_MS } from './sessions.constants';
import type { SessionsRepository } from './sessions.repository';
import { SessionsService } from './sessions.service';
import type { SessionRenewal } from './sessions.types';

const createConfig = (secret: string) => ({ get: () => secret }) as unknown as ConfigService<Env, true>;
const minutesFromNow = (minutes: number) => new Date(Date.now() + minutes * 60_000);
const createTokens = (id: number, minutes: number) => ({
  refreshToken: `refresh-${id}`,
  idToken: `id-${id}`,
  accessExpiresAt: minutesFromNow(minutes),
});

class FakeRepository {
  rows = new Map<string, Session>();
  async create(data: Omit<Session, 'id' | 'createdAt'>) {
    this.rows.set('session-1', { ...data, id: 'session-1', createdAt: new Date() });
  }
  async findActive({ id, tokenHash }: { id?: string; tokenHash?: string }) {
    const row = [...this.rows.values()].find((item) => item.id === id || item.tokenHash === tokenHash);
    return row && row.expiresAt > new Date() ? { ...row, user: { departmentId: 'department-1' } } : null;
  }
  async renew(id: string, renew: (session: Session) => Promise<SessionRenewal | null>) {
    const row = this.rows.get(id);
    if (!row) return false;
    const data = await renew(row);
    if (data) this.rows.set(id, { ...row, ...data });
    else this.rows.delete(id);
    return data !== null;
  }
  async delete(tokenHash: string) {
    const row = [...this.rows.values()].find((item) => item.tokenHash === tokenHash);
    if (row) this.rows.delete(row.id);
    return row ?? null;
  }
}

describe('SessionsService', () => {
  const refresh = vi.fn();
  let repository: FakeRepository;
  const createService = (secret = 'a-test-secret-of-at-least-32-chars!!') =>
    new SessionsService(
      repository as unknown as SessionsRepository,
      { refresh } as unknown as IamClient,
      createConfig(secret),
    );

  beforeEach(() => {
    repository = new FakeRepository();
    refresh.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('stores neither the session token nor the IAM tokens in clear', async () => {
    const token = await createService().create('user-1', createTokens(1, 15));
    const stored = JSON.stringify([...repository.rows.values()]);
    for (const secret of [token, 'refresh-1', 'id-1']) expect(stored).not.toContain(secret);
  });

  it('reads the user of a session without calling IAM', async () => {
    const service = createService();
    const token = await service.create('user-1', createTokens(1, 15));
    expect(await service.authenticate(token)).toEqual({
      userId: 'user-1',
      departmentId: 'department-1',
      sessionId: 'session-1',
    });
    expect(await service.authenticate('another-token')).toBeNull();
    expect(refresh).not.toHaveBeenCalled();
  });

  it('refreshes once for parallel requests, then uses the new tokens', async () => {
    const service = createService();
    const token = await service.create('user-1', createTokens(1, -1));
    refresh.mockResolvedValueOnce(createTokens(2, -1)).mockResolvedValueOnce(createTokens(3, 15));

    const users = await Promise.all([1, 2, 3].map(() => service.authenticate(token)));
    expect(users.every((user) => user?.userId === 'user-1')).toBe(true);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(refresh).toHaveBeenLastCalledWith({ refreshToken: 'refresh-1', idToken: 'id-1' });

    await service.authenticate(token);
    expect(refresh).toHaveBeenLastCalledWith({ refreshToken: 'refresh-2', idToken: 'id-2' });
    expect(await service.delete(token)).toBe('id-3');
  });

  it('lasts 30 days from the last refresh', async () => {
    vi.useFakeTimers();
    const service = createService();
    const token = await service.create('user-1', createTokens(1, 15));
    const getExpiry = () => repository.rows.get('session-1')?.expiresAt.getTime();
    const createdExpiry = Date.now() + SESSION_MAX_AGE_MS;

    vi.advanceTimersByTime(10 * 60_000);
    await service.authenticate(token);
    expect(getExpiry()).toBe(createdExpiry);

    vi.advanceTimersByTime(SESSION_MAX_AGE_MS - 20 * 60_000);
    refresh.mockResolvedValueOnce(createTokens(2, 15));
    expect(await service.authenticate(token)).not.toBeNull();
    expect(getExpiry()).toBe(Date.now() + SESSION_MAX_AGE_MS);

    vi.advanceTimersByTime(SESSION_MAX_AGE_MS);
    expect(await service.authenticate(token)).toBeNull();
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('ends the session when IAM refuses the refresh', async () => {
    const service = createService();
    const token = await service.create('user-1', createTokens(1, -1));
    refresh.mockResolvedValue(null);
    expect(await service.authenticate(token)).toBeNull();
    expect(repository.rows.size).toBe(0);
  });

  it('keeps the session when IAM is down', async () => {
    const service = createService();
    const token = await service.create('user-1', createTokens(1, -1));
    refresh.mockRejectedValueOnce(new ServiceUnavailableException());
    await expect(service.authenticate(token)).rejects.toBeInstanceOf(ServiceUnavailableException);
    refresh.mockResolvedValueOnce(createTokens(2, 15));
    expect(await service.authenticate(token)).not.toBeNull();
  });

  it('ends the sessions encrypted with another secret', async () => {
    const token = await createService().create('user-1', createTokens(1, -1));
    expect(await createService('another-secret-of-at-least-32-chars!').authenticate(token)).toBeNull();
    expect(refresh).not.toHaveBeenCalled();
  });

  it('tells an open stream when its session ends', async () => {
    vi.useFakeTimers();
    const service = createService();
    const token = await service.create('user-1', createTokens(1, 15));
    const onEnd = vi.fn();
    service.watchEnd('session-1').subscribe(onEnd);

    await vi.advanceTimersByTimeAsync(SESSION_WATCH_INTERVAL_MS);
    expect(onEnd).not.toHaveBeenCalled();
    await service.delete(token);
    await vi.advanceTimersByTimeAsync(SESSION_WATCH_INTERVAL_MS);
    expect(onEnd).toHaveBeenCalledTimes(1);
  });
});
