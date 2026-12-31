"use client";

import { ErrorCode } from "@/shared/constants/error-code.constants";
import { getApiErrorCode } from "@/shared/lib/api-client";
import { Button, DataState, DataTable, toast, Typography, type DataTableColumn } from "@tomato/ui";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { ClientColumn, ClientType } from "../clients.constants";
import type { Client, ClientCredentials, CreateClientInput } from "../clients.types";
import { useClients } from "../hooks/use-clients";
import { renewClientSecret } from "../services/clients.service";
import { ClientCredentialsDialog } from "./client-credentials-dialog";
import { ClientFormDialog } from "./client-form-dialog";
import { ClientRowActions } from "./client-row-actions";

const COLUMNS: DataTableColumn[] = [
  { id: ClientColumn.NAME, label: "NAME", size: { width: 2 } },
  { id: ClientColumn.ID, label: "CLIENT ID", size: { width: 3 } },
  { id: ClientColumn.TYPE, label: "TYPE", size: { width: 2 } },
  { id: ClientColumn.REDIRECT, label: "REDIRECT URLS", size: { width: 4 } },
];

function ClientCell({ column, client }: { column: DataTableColumn; client: Client }) {
  switch (column.id) {
    case ClientColumn.ID:
      return <Typography className="truncate text-muted-foreground">{client.id}</Typography>;
    case ClientColumn.TYPE:
      return (
        <Typography className="truncate">
          {client.type === ClientType.CONFIDENTIAL ? "Confidential" : "Public"}
        </Typography>
      );
    case ClientColumn.REDIRECT:
      return (
        <Typography className="truncate text-muted-foreground" title={client.redirectUris.join("\n")}>
          {client.redirectUris.join(", ")}
        </Typography>
      );
    default:
      return <Typography className="truncate font-medium">{client.name}</Typography>;
  }
}

export function ClientList() {
  const { clients, isLoading, error, create, update, remove } = useClients();
  const [isCreating, setIsCreating] = useState(false);
  const [edited, setEdited] = useState<Client | null>(null);
  const [credentials, setCredentials] = useState<ClientCredentials | null>(null);

  async function handleCreate(input: CreateClientInput) {
    const { client, secret } = await create(input);
    setIsCreating(false);
    setCredentials({ name: client.name, clientId: client.id, secret });
  }

  async function handleRenewSecret({ id, name }: Client) {
    try {
      setCredentials({ name, clientId: id, secret: await renewClientSecret(id) });
    } catch {
      toast.error("Could not replace the secret");
    }
  }

  async function handleDelete(id: string) {
    try {
      await remove(id);
    } catch {
      toast.error("Could not delete the client");
    }
  }

  return (
    <section aria-labelledby="clients-heading" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex flex-col gap-1">
          <Typography as="h1" id="clients-heading" className="text-lg font-semibold">
            Clients
          </Typography>
          <Typography as="p" className="text-sm text-muted-foreground">
            The apps that log their users in through IAM. They get no consent page: only register your own.
          </Typography>
        </div>
        <Button className="ml-auto" onClick={() => setIsCreating(true)}>
          <PlusIcon />
          <Typography>New client</Typography>
        </Button>
      </div>
      <DataState
        isLoading={isLoading}
        hasError={error !== null}
        isEmpty={clients.length === 0}
        errorMessage={
          getApiErrorCode(error) === ErrorCode.FORBIDDEN
            ? "Only administrators can manage clients."
            : "Could not load the clients."
        }
        emptyMessage="No client yet."
      >
        <DataTable
          columns={COLUMNS}
          items={clients}
          renderHeader={(column) => <Typography>{column.label}</Typography>}
          renderCell={(column, client) => <ClientCell column={column} client={client} />}
          renderRowActions={(client) => (
            <ClientRowActions
              client={client}
              onConnect={() => setCredentials({ name: client.name, clientId: client.id, secret: null })}
              onEdit={() => setEdited(client)}
              onRenewSecret={() => void handleRenewSecret(client)}
              onDelete={() => void handleDelete(client.id)}
            />
          )}
        />
      </DataState>
      <ClientFormDialog isOpen={isCreating} onClose={() => setIsCreating(false)} onSubmit={handleCreate} />
      <ClientFormDialog
        key={edited?.id}
        isOpen={edited !== null}
        client={edited ?? undefined}
        onClose={() => setEdited(null)}
        onSubmit={async ({ name, redirectUris, postLogoutRedirectUris }) => {
          if (!edited) return;
          await update(edited.id, { name, redirectUris, postLogoutRedirectUris });
          setEdited(null);
        }}
      />
      <ClientCredentialsDialog credentials={credentials} onClose={() => setCredentials(null)} />
    </section>
  );
}
