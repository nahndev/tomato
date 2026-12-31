import { ConflictException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { hashSecret } from '../../common';
import type { OauthPayloadsRepository } from '../oauth-payloads/oauth-payloads.repository';
import { ClientType } from './clients.constants';
import type { ClientsRepository } from './clients.repository';
import { ClientsService } from './clients.service';

const INPUT = { name: 'App', redirectUris: ['https://app.test/callback'] };

describe('ClientsService', () => {
  const repository = { create: vi.fn(), findManaged: vi.fn(), update: vi.fn(), delete: vi.fn() };
  const payloads = { deleteAllOfClient: vi.fn() };
  const service = new ClientsService(
    repository as unknown as ClientsRepository,
    payloads as unknown as OauthPayloadsRepository,
  );

  beforeEach(() => {
    vi.resetAllMocks();
    repository.create.mockImplementation(async (data: object) => data);
  });

  it('returns the secret of a confidential client once and stores its hash', async () => {
    const { client, secret } = await service.create({ ...INPUT, type: ClientType.CONFIDENTIAL });
    expect(client.type).toBe(ClientType.CONFIDENTIAL);
    expect(client).not.toHaveProperty('secretHash');
    expect(repository.create).toHaveBeenCalledWith(expect.objectContaining({ secretHash: hashSecret(secret ?? '') }));
  });

  it('gives no secret to a public client, then or later', async () => {
    const { client, secret } = await service.create({ ...INPUT, type: ClientType.PUBLIC });
    expect(client.type).toBe(ClientType.PUBLIC);
    expect(secret).toBeNull();
    repository.findManaged.mockResolvedValue({ id: client.id, secretHash: null });
    await expect(service.renewSecret(client.id)).rejects.toBeInstanceOf(ConflictException);
  });

  it('deletes the tokens with the client', async () => {
    repository.delete.mockResolvedValue(true);
    await service.remove('client-1');
    expect(payloads.deleteAllOfClient).toHaveBeenCalledWith('client-1');
  });

  it('does not find an unknown or built-in client', async () => {
    repository.delete.mockResolvedValue(false);
    repository.update.mockResolvedValue(null);
    repository.findManaged.mockResolvedValue(null);
    await expect(service.remove('iam-web')).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.update('iam-web', { name: 'x' })).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.renewSecret('iam-web')).rejects.toBeInstanceOf(NotFoundException);
  });
});
