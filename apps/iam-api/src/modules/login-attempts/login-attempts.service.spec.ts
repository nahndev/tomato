import { beforeEach, describe, expect, it } from 'vitest';
import { TooManyRequestsException } from '../../common';
import { MAX_ATTEMPTS_PER_EMAIL, MAX_ATTEMPTS_PER_IP } from './login-attempts.constants';
import type { LoginAttemptsRepository } from './login-attempts.repository';
import { LoginAttemptsService } from './login-attempts.service';

describe('LoginAttemptsService', () => {
  let counts: Map<string, number>;
  let service: LoginAttemptsService;

  beforeEach(() => {
    counts = new Map();
    const add = (key: string, amount: number) => counts.set(key, (counts.get(key) ?? 0) + amount).get(key);
    service = new LoginAttemptsService({
      increment: async (key: string) => add(key, 1),
      decrement: async (key: string) => void add(key, -1),
      delete: async (key: string) => void counts.delete(key),
    } as unknown as LoginAttemptsRepository);
  });

  it('limits the attempts on one email, from any ip', async () => {
    for (let i = 0; i < MAX_ATTEMPTS_PER_EMAIL; i++) await service.start('a@tomato.com', `ip-${i}`);
    await expect(service.start('a@tomato.com', 'ip-new')).rejects.toBeInstanceOf(TooManyRequestsException);
    await expect(service.start('b@tomato.com', 'ip-new')).resolves.toBeUndefined();
  });

  it('limits the attempts from one ip, on any email', async () => {
    for (let i = 0; i < MAX_ATTEMPTS_PER_IP; i++) await service.start(`${i}@tomato.com`, 'ip');
    await expect(service.start('new@tomato.com', 'ip')).rejects.toBeInstanceOf(TooManyRequestsException);
  });

  it('forgets the attempts on an email after a success', async () => {
    for (let i = 0; i < MAX_ATTEMPTS_PER_EMAIL; i++) await service.start('a@tomato.com', 'ip');
    await service.succeed('a@tomato.com', 'ip');
    await expect(service.start('a@tomato.com', 'ip')).resolves.toBeUndefined();
  });
});
