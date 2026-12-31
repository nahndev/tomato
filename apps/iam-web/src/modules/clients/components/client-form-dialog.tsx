"use client";

import { FormField } from "@/shared/components/form-field";
import { ErrorCode } from "@/shared/constants/error-code.constants";
import { getApiErrorCode } from "@/shared/lib/api-client";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Typography,
} from "@tomato/ui";
import { type FormEvent, useState } from "react";
import { CLIENT_NAME_MAX_LENGTH, ClientType } from "../clients.constants";
import type { Client, CreateClientInput } from "../clients.types";
import { parseUris } from "../clients.utils";
import { UrisField } from "./uris-field";

interface ClientFormProps {
  /** Edits this client; creates one without it. */
  client?: Client;
  onSubmit: (input: CreateClientInput) => Promise<void>;
}

function ClientForm({ client, onSubmit }: ClientFormProps) {
  const [name, setName] = useState(client?.name ?? "");
  const [type, setType] = useState<ClientType>(client?.type ?? ClientType.CONFIDENTIAL);
  const [redirectUris, setRedirectUris] = useState(client?.redirectUris.join("\n") ?? "");
  const [logoutUris, setLogoutUris] = useState(client?.postLogoutRedirectUris.join("\n") ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isValid = name.trim() !== "" && parseUris(redirectUris).length > 0;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!isValid) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        name: name.trim(),
        type,
        redirectUris: parseUris(redirectUris),
        postLogoutRedirectUris: parseUris(logoutUris),
      });
    } catch (caught) {
      setError(
        getApiErrorCode(caught) === ErrorCode.VALIDATION_FAILED
          ? "Check the URLs: https only (http on localhost), with no wildcard or #."
          : "Could not save the client.",
      );
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="grid gap-4">
      <DialogHeader>
        <DialogTitle>
          <Typography>{client ? "Edit client" : "New client"}</Typography>
        </DialogTitle>
        <DialogDescription>
          <Typography>An app that logs its users in through IAM.</Typography>
        </DialogDescription>
      </DialogHeader>
      <FormField label="Name" required maxLength={CLIENT_NAME_MAX_LENGTH} value={name} onChange={setName} />
      {!client && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="client-type">
            <Typography>Type</Typography>
          </Label>
          <Select value={type} onValueChange={(value) => setType(value as ClientType)}>
            <SelectTrigger id="client-type" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ClientType.CONFIDENTIAL}>
                <Typography>Confidential: app with a server</Typography>
              </SelectItem>
              <SelectItem value={ClientType.PUBLIC}>
                <Typography>Public: app in the browser only</Typography>
              </SelectItem>
            </SelectContent>
          </Select>
          <Typography as="p" className="text-sm text-muted-foreground">
            {type === ClientType.CONFIDENTIAL
              ? "Gets a secret, which must stay on its server."
              : "Gets no secret, as anyone could read it in the browser."}{" "}
            This cannot be changed later.
          </Typography>
        </div>
      )}
      <UrisField
        label="Redirect URLs"
        hint="Where the app receives the login. One per line, compared exactly."
        placeholder="https://app.example.com/auth/callback"
        isRequired
        value={redirectUris}
        onChange={setRedirectUris}
      />
      <UrisField
        label="Logout redirect URLs (optional)"
        hint="Where users can go after they log out. One per line."
        placeholder="https://app.example.com/"
        value={logoutUris}
        onChange={setLogoutUris}
      />
      {error && (
        <Typography as="p" role="alert" className="text-sm text-danger">
          {error}
        </Typography>
      )}
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline">
            <Typography>Cancel</Typography>
          </Button>
        </DialogClose>
        <Button type="submit" disabled={!isValid || isSubmitting}>
          <Typography>{client ? "Save" : "Create"}</Typography>
        </Button>
      </DialogFooter>
    </form>
  );
}

interface ClientFormDialogProps extends ClientFormProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ClientFormDialog({ isOpen, onClose, ...props }: ClientFormDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <ClientForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
