import type { ClientType } from "./clients.constants";

export interface Client {
  id: string;
  name: string;
  type: ClientType;
  redirectUris: string[];
  postLogoutRedirectUris: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ClientInput {
  name: string;
  redirectUris: string[];
  postLogoutRedirectUris: string[];
}

export interface CreateClientInput extends ClientInput {
  type: ClientType;
}

/** What an app needs to use IAM; the secret can only be read when it is created. */
export interface ClientCredentials {
  name: string;
  clientId: string;
  secret: string | null;
}
