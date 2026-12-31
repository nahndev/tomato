import { apiClient } from "@/shared/lib/api-client";
import type { Client, ClientInput, CreateClientInput } from "../clients.types";

export async function listClients(): Promise<Client[]> {
  const { data } = await apiClient.get<Client[]>("/clients");
  return data;
}

export async function createClient(input: CreateClientInput): Promise<{ client: Client; secret: string | null }> {
  const { data } = await apiClient.post<{ client: Client; secret: string | null }>("/clients", input);
  return data;
}

export async function updateClient(id: string, input: ClientInput): Promise<Client> {
  const { data } = await apiClient.patch<Client>(`/clients/${encodeURIComponent(id)}`, input);
  return data;
}

export async function renewClientSecret(id: string): Promise<string> {
  const { data } = await apiClient.post<{ secret: string }>(`/clients/${encodeURIComponent(id)}/secrets`);
  return data.secret;
}

export async function deleteClient(id: string): Promise<void> {
  await apiClient.delete(`/clients/${encodeURIComponent(id)}`);
}
