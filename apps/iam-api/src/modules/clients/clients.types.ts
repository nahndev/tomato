import type { OauthClient } from '../../generated/prisma/client';
import type { ClientType } from './clients.constants';

export type Client = Omit<OauthClient, 'secretHash' | 'responseType'> & { type: ClientType };

/** `secret` is readable only here: the database keeps its hash. Null for a public client. */
export interface CreatedClient {
  client: Client;
  secret: string | null;
}

export interface ClientSecret {
  secret: string;
}

export type ClientCreateData = Pick<
  OauthClient,
  'id' | 'name' | 'secretHash' | 'redirectUris' | 'postLogoutRedirectUris'
>;

export type ClientUpdateData = Partial<Omit<ClientCreateData, 'id'>>;
