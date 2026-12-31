"use client";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  toast,
  Typography,
} from "@tomato/ui";
import { CopyIcon } from "lucide-react";
import type { PasswordLink } from "../accounts.types";

export interface AccountPasswordLink extends PasswordLink {
  email: string;
}

interface PasswordLinkDialogProps {
  link: AccountPasswordLink | null;
  onClose: () => void;
}

export function PasswordLinkDialog({ link, onClose }: PasswordLinkDialogProps) {
  async function handleCopy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy the link: select it and copy it by hand");
    }
  }

  return (
    <Dialog open={link !== null} onOpenChange={(isOpen) => !isOpen && onClose()}>
      {link && (
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              <Typography>Set-password link</Typography>
            </DialogTitle>
            <DialogDescription>
              <Typography>
                Send this link to {link.email}. It works once, until{" "}
                {new Date(link.expiresAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}, and is
                not shown again.
              </Typography>
            </DialogDescription>
          </DialogHeader>
          <Input
            readOnly
            value={link.url}
            aria-label="Set-password link"
            onFocus={(event) => event.target.select()}
          />
          <DialogFooter>
            <Button onClick={() => void handleCopy(link.url)}>
              <CopyIcon />
              <Typography>Copy link</Typography>
            </Button>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}
