import { Injectable } from '@nestjs/common';
import { PrismaErrorCode, PrismaService, isPrismaError } from '../../common';
import type { OauthClient } from '../../generated/prisma/client';
import { OauthResponseType } from '../oauth/oauth.constants';
import type { ClientCreateData, ClientUpdateData } from './clients.types';

// The built-in client of `iam-web` stays out: changing it would lock everyone out of these pages.
const MANAGED = { responseType: OauthResponseType.CODE };

@Injectable()
export class ClientsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** Any client, the built-in one included. */
  findById(id: string): Promise<OauthClient | null> {
    return this.prisma.oauthClient.findUnique({ where: { id } });
  }

  findManaged(id: string): Promise<OauthClient | null> {
    return this.prisma.oauthClient.findUnique({ where: { id, ...MANAGED } });
  }

  findAllManaged(): Promise<OauthClient[]> {
    return this.prisma.oauthClient.findMany({ where: MANAGED, orderBy: [{ name: 'asc' }, { id: 'asc' }] });
  }

  create(data: ClientCreateData): Promise<OauthClient> {
    return this.prisma.oauthClient.create({ data: { ...data, ...MANAGED } });
  }

  async update(id: string, data: ClientUpdateData): Promise<OauthClient | null> {
    try {
      return await this.prisma.oauthClient.update({ where: { id, ...MANAGED }, data });
    } catch (error) {
      if (isPrismaError(error, PrismaErrorCode.RECORD_NOT_FOUND)) return null;
      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    const { count } = await this.prisma.oauthClient.deleteMany({ where: { id, ...MANAGED } });
    return count > 0;
  }
}
