"use client";

import type { Account } from "@/modules/auth";
import { FormField } from "@/shared/components/form-field";
import { AccountRole } from "@/shared/constants/account.constants";
import { ErrorCode } from "@/shared/constants/error-code.constants";
import { getApiErrorCode } from "@/shared/lib/api-client";
import {
  Button,
  Checkbox,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Label,
  Typography,
} from "@tomato/ui";
import { PlusIcon } from "lucide-react";
import { type FormEvent, useState } from "react";
import { z } from "zod";
import type { CreateAccountInput } from "../accounts.types";

const emailSchema = z.string().trim().pipe(z.email());

interface CreateAccountDialogProps {
  onCreate: (input: CreateAccountInput) => Promise<Account>;
  onCreated: (account: Account) => void;
}

export function CreateAccountDialog({ onCreate, onCreated }: CreateAccountDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const parsed = emailSchema.safeParse(email);

  function handleOpenChange(nextOpen: boolean) {
    setIsOpen(nextOpen);
    setEmail("");
    setIsAdmin(false);
    setError(null);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!parsed.success) return;
    setIsSubmitting(true);
    setError(null);
    try {
      const account = await onCreate({
        email: parsed.data,
        role: isAdmin ? AccountRole.ADMIN : AccountRole.MEMBER,
      });
      handleOpenChange(false);
      onCreated(account);
    } catch (caught) {
      setError(
        getApiErrorCode(caught) === ErrorCode.CONFLICT
          ? "This email already has an account."
          : "Could not create the account.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <PlusIcon />
          <Typography>New account</Typography>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={(event) => void handleSubmit(event)} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>
              <Typography>New account</Typography>
            </DialogTitle>
            <DialogDescription>
              <Typography>You then get a link for the person to set their password.</Typography>
            </DialogDescription>
          </DialogHeader>
          <FormField label="Email" type="email" required value={email} onChange={setEmail} error={error} />
          <div className="flex items-center gap-2">
            <Checkbox
              id="account-admin"
              checked={isAdmin}
              onCheckedChange={(checked) => setIsAdmin(checked === true)}
            />
            <Label htmlFor="account-admin">
              <Typography>Can manage accounts</Typography>
            </Label>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                <Typography>Cancel</Typography>
              </Button>
            </DialogClose>
            <Button type="submit" disabled={!parsed.success || isSubmitting}>
              <Typography>Create</Typography>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
