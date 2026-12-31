"use client";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  toast,
  Typography,
} from "@tomato/ui";
import { CopyIcon } from "lucide-react";
import { useId } from "react";
import type { ClientCredentials } from "../clients.types";

function CopyField({ label, value }: { label: string; value: string }) {
  const id = useId();

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied`);
    } catch {
      toast.error("Could not copy: select the text and copy it by hand");
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>
        <Typography>{label}</Typography>
      </Label>
      <div className="flex gap-2">
        <Input id={id} readOnly value={value} onFocus={(event) => event.target.select()} />
        <Button variant="outline" size="icon" aria-label={`Copy ${label}`} onClick={() => void handleCopy()}>
          <CopyIcon />
        </Button>
      </div>
    </div>
  );
}

interface ClientCredentialsDialogProps {
  credentials: ClientCredentials | null;
  onClose: () => void;
}

export function ClientCredentialsDialog({ credentials, onClose }: ClientCredentialsDialogProps) {
  return (
    <Dialog open={credentials !== null} onOpenChange={(isOpen) => !isOpen && onClose()}>
      {credentials && (
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              <Typography>Connect {credentials.name}</Typography>
            </DialogTitle>
            <DialogDescription>
              <Typography>
                {credentials.secret
                  ? "Copy the secret now: it is not shown again."
                  : "Set these values in the OpenID Connect library of the app."}
              </Typography>
            </DialogDescription>
          </DialogHeader>
          <CopyField label="Issuer" value={window.location.origin} />
          <CopyField label="Client ID" value={credentials.clientId} />
          {credentials.secret && <CopyField label="Client secret" value={credentials.secret} />}
          <Typography as="p" className="text-sm text-muted-foreground">
            Flow: authorization code with PKCE (S256), scope “openid email”.
          </Typography>
        </DialogContent>
      )}
    </Dialog>
  );
}
