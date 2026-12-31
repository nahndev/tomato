import { Provider, errors } from 'oidc-provider';
import type { Adapter, AdapterPayload } from 'oidc-provider';
import type { OauthClient, OauthPayload } from '../../generated/prisma/client';
import type { ClientsRepository } from '../clients/clients.repository';
import { SESSION_MODEL } from '../oauth-payloads/oauth-payloads.constants';
import type { OauthPayloadsRepository } from '../oauth-payloads/oauth-payloads.repository';
import { OauthResponseType } from './oauth.constants';

function toPayload(row: OauthPayload | null): AdapterPayload | undefined {
  if (!row) return undefined;
  const payload = row.payload as AdapterPayload;
  return row.consumedAt ? { ...payload, consumed: Math.floor(row.consumedAt.getTime() / 1000) } : payload;
}

export class PayloadAdapter implements Adapter {
  constructor(
    private readonly model: string,
    private readonly payloads: OauthPayloadsRepository,
  ) {}

  async upsert(id: string, payload: AdapterPayload, expiresIn?: number): Promise<void> {
    const isSession = this.model === SESSION_MODEL;
    await this.payloads.save({
      model: this.model,
      id,
      // Drops the `undefined` values, which Prisma refuses in a Json column.
      payload: JSON.parse(JSON.stringify(payload)) as Record<string, unknown>,
      accountId: payload.accountId ?? null,
      sessionUid: (isSession ? payload.uid : payload.sessionUid) ?? null,
      grantId: payload.grantId ?? null,
      userAgent: isSession ? (Provider.ctx?.get('user-agent') || null) : null,
      expiresAt: expiresIn ? new Date(Date.now() + expiresIn * 1000) : null,
    });
  }

  async find(id: string) {
    return toPayload(await this.payloads.find(this.model, id));
  }

  async findByUid(uid: string) {
    return toPayload(await this.payloads.findSession(uid));
  }

  // Only the device flow uses it, which is off.
  async findByUserCode() {
    return undefined;
  }

  async consume(id: string): Promise<void> {
    if (!(await this.payloads.consume(this.model, id))) throw new errors.InvalidGrant('already used');
  }

  destroy(id: string): Promise<void> {
    return this.payloads.delete(this.model, id);
  }

  revokeByGrantId(grantId: string): Promise<void> {
    return this.payloads.deleteByGrant(this.model, grantId);
  }
}

function toClientMetadata(client: OauthClient): AdapterPayload {
  const isCodeClient = client.responseType === OauthResponseType.CODE;
  return {
    client_id: client.id,
    client_name: client.name,
    // The hash: see `compareClientSecret` in `OauthProviderService`.
    client_secret: client.secretHash ?? undefined,
    token_endpoint_auth_method: client.secretHash ? 'client_secret_basic' : 'none',
    redirect_uris: client.redirectUris,
    post_logout_redirect_uris: client.postLogoutRedirectUris,
    response_types: [isCodeClient ? OauthResponseType.CODE : OauthResponseType.NONE],
    grant_types: isCodeClient ? ['authorization_code', 'refresh_token'] : [],
  };
}

/** Clients are written by the `clients` module: the provider only reads them. */
export class ClientAdapter implements Adapter {
  constructor(private readonly clients: ClientsRepository) {}

  async find(id: string) {
    const client = await this.clients.findById(id);
    return client ? toClientMetadata(client) : undefined;
  }

  async upsert() {}
  async findByUserCode() {
    return undefined;
  }
  async findByUid() {
    return undefined;
  }
  async consume() {}
  async destroy() {}
  async revokeByGrantId() {}
}
