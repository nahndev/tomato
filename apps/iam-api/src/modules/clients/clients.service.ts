import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { generateSecret, hashSecret } from '../../common';
import type { OauthClient } from '../../generated/prisma/client';
import { OauthPayloadsRepository } from '../oauth-payloads/oauth-payloads.repository';
import { ClientType } from './clients.constants';
import { ClientsRepository } from './clients.repository';
import type { Client, ClientSecret, CreatedClient } from './clients.types';
import type { CreateClientDto } from './dto/create-client.dto';
import type { UpdateClientDto } from './dto/update-client.dto';

function toClient({ id, name, secretHash, redirectUris, postLogoutRedirectUris, createdAt, updatedAt }: OauthClient): Client {
  const type = secretHash ? ClientType.CONFIDENTIAL : ClientType.PUBLIC;
  return { id, name, type, redirectUris, postLogoutRedirectUris, createdAt, updatedAt };
}

@Injectable()
export class ClientsService {
  constructor(
    private readonly repository: ClientsRepository,
    private readonly payloads: OauthPayloadsRepository,
  ) {}

  async list(): Promise<Client[]> {
    return (await this.repository.findAllManaged()).map(toClient);
  }

  async create({ name, type, redirectUris, postLogoutRedirectUris = [] }: CreateClientDto): Promise<CreatedClient> {
    const secret = type === ClientType.CONFIDENTIAL ? generateSecret() : null;
    const client = await this.repository.create({
      id: randomUUID(),
      name,
      secretHash: secret && hashSecret(secret),
      redirectUris,
      postLogoutRedirectUris,
    });
    return { client: toClient(client), secret };
  }

  async update(id: string, { name, redirectUris, postLogoutRedirectUris }: UpdateClientDto): Promise<Client> {
    const client = await this.repository.update(id, { name, redirectUris, postLogoutRedirectUris });
    if (!client) throw new NotFoundException();
    return toClient(client);
  }

  /** The previous secret stops working at once. */
  async renewSecret(id: string): Promise<ClientSecret> {
    const client = await this.repository.findManaged(id);
    if (!client) throw new NotFoundException();
    // A secret would turn a public client into a confidential one.
    if (!client.secretHash) throw new ConflictException();
    const secret = generateSecret();
    if (!(await this.repository.update(id, { secretHash: hashSecret(secret) }))) throw new NotFoundException();
    return { secret };
  }

  async remove(id: string): Promise<void> {
    if (!(await this.repository.delete(id))) throw new NotFoundException();
    await this.payloads.deleteAllOfClient(id);
  }
}
