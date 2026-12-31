import { ForbiddenException, NotFoundException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { hashPassword, hashSecret } from '../../common';
import type { Env } from '../../config.schema';
import type { OauthPayloadsRepository } from '../oauth-payloads/oauth-payloads.repository';
import { AccountRole, AccountStatus } from './accounts.constants';
import type { AccountsRepository } from './accounts.repository';
import { AccountsService } from './accounts.service';

const PASSWORD = 'a-correct-password';
const config = { get: () => 'http://iam.test' } as unknown as ConfigService<Env, true>;

describe('AccountsService', () => {
  const repository = {
    findById: vi.fn(),
    findWithPassword: vi.fn(),
    update: vi.fn(),
    savePassword: vi.fn(),
    createToken: vi.fn(),
    takeToken: vi.fn(),
  };
  const payloads = { deleteAllOfAccount: vi.fn(), deleteOtherSessions: vi.fn() };
  let service: AccountsService;

  beforeEach(() => {
    vi.resetAllMocks();
    service = new AccountsService(
      repository as unknown as AccountsRepository,
      payloads as unknown as OauthPayloadsRepository,
      config,
    );
  });

  describe('authenticate', () => {
    it('returns the id for the right password', async () => {
      const passwordHash = await hashPassword(PASSWORD);
      repository.findWithPassword.mockResolvedValue({ id: 'a', status: AccountStatus.ACTIVE, passwordHash });
      expect(await service.authenticate('a@tomato.com', PASSWORD)).toBe('a');
    });

    it('fails the same way for a wrong password, no account, no password and a disabled account', async () => {
      const passwordHash = await hashPassword(PASSWORD);
      const cases = [
        { account: { id: 'a', status: AccountStatus.ACTIVE, passwordHash }, password: 'a-wrong-password' },
        { account: null, password: PASSWORD },
        { account: { id: 'a', status: AccountStatus.ACTIVE, passwordHash: null }, password: PASSWORD },
        { account: { id: 'a', status: AccountStatus.DISABLED, passwordHash }, password: PASSWORD },
      ];
      for (const { account, password } of cases) {
        repository.findWithPassword.mockResolvedValue(account);
        expect(await service.authenticate('a@tomato.com', password)).toBeNull();
      }
    });
  });

  describe('update', () => {
    it('logs a disabled account out everywhere', async () => {
      repository.findById.mockResolvedValue({ id: 'a' });
      repository.update.mockResolvedValue({ id: 'a', status: AccountStatus.DISABLED });
      await service.update('a', { status: AccountStatus.DISABLED }, 'admin');
      expect(payloads.deleteAllOfAccount).toHaveBeenCalledWith('a');
    });

    it('refuses that admins disable or demote themselves', async () => {
      for (const dto of [{ status: AccountStatus.DISABLED }, { role: AccountRole.MEMBER }]) {
        await expect(service.update('admin', dto, 'admin')).rejects.toBeInstanceOf(ForbiddenException);
      }
      expect(repository.update).not.toHaveBeenCalled();
    });
  });

  it('keeps only the current session on a password change', async () => {
    await service.changePassword('a', PASSWORD, 'session-1');
    expect(payloads.deleteOtherSessions).toHaveBeenCalledWith('a', 'session-1');
  });

  describe('password links', () => {
    it('stores only the hash of the token', async () => {
      repository.findById.mockResolvedValue({ id: 'a' });
      const { url } = await service.createPasswordLink('a');
      const [base, token] = url.split('#token=');
      expect(base).toBe('http://iam.test/set-password');
      expect(repository.createToken).toHaveBeenCalledWith('a', hashSecret(token), expect.any(Date));
    });

    it('sets the password and logs the account out', async () => {
      repository.takeToken.mockResolvedValue('a');
      await service.redeemPasswordLink('token', PASSWORD);
      expect(repository.savePassword).toHaveBeenCalledWith('a', expect.stringMatching(/^\$argon2id\$/));
      expect(payloads.deleteAllOfAccount).toHaveBeenCalledWith('a');
    });

    it('refuses an unknown, used or expired token', async () => {
      repository.takeToken.mockResolvedValue(null);
      await expect(service.redeemPasswordLink('token', PASSWORD)).rejects.toBeInstanceOf(NotFoundException);
      expect(repository.savePassword).not.toHaveBeenCalled();
    });
  });
});
