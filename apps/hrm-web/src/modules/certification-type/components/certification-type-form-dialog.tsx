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
  Typography,
} from "@tomato/ui";
import { type FormEvent, useState } from "react";
import { EXPIRING_SOON_DEFAULT_DAYS } from "../certification-type.constants";
import { certificationTypeSchema, type CertificationTypeDraft, type CertificationTypeInput } from "../certification-type.schemas";
import type { CertificationType } from "../certification-type.types";

interface CertificationTypeFormProps {
  /** Without an item, the form creates one. */
  certificationType: CertificationType | null;
  onSubmit: (input: CertificationTypeInput) => Promise<void>;
  onClose: () => void;
}

function CertificationTypeForm({ certificationType, onSubmit, onClose }: CertificationTypeFormProps) {
  const [draft, setDraft] = useState<CertificationTypeDraft>({
    name: certificationType?.name ?? "",
    expiringSoonDays: String(certificationType?.expiringSoonDays ?? EXPIRING_SOON_DEFAULT_DAYS),
  });
  const [isChecked, setIsChecked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const parsed = certificationTypeSchema.safeParse(draft);
  const getFieldProps = (field: keyof CertificationTypeDraft) => ({
    value: draft[field],
    onChange: (value: string) => setDraft({ ...draft, [field]: value }),
    error: isChecked ? parsed.error?.issues.find(({ path }) => path[0] === field)?.message : undefined,
  });

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsChecked(true);
    if (!parsed.success) return;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmit(parsed.data);
      onClose();
    } catch (error) {
      setSubmitError(
        getApiErrorCode(error) === ErrorCode.CONFLICT
          ? "This name is already in use."
          : "Could not save the certification type.",
      );
      setIsSubmitting(false);
    }
  }

  return (
    <form noValidate onSubmit={(event) => void handleSubmit(event)} className="grid gap-4">
      <DialogHeader>
        <DialogTitle>
          <Typography>{certificationType ? "Edit certification type" : "New certification type"}</Typography>
        </DialogTitle>
        <DialogDescription>
          <Typography>The name is unique in the department.</Typography>
        </DialogDescription>
      </DialogHeader>
      <FormField label="Name" required {...getFieldProps("name")} />
      <FormField
        label="Warning period (days)"
        inputMode="numeric"
        required
        hint="How long before the expiry date a certification becomes Expiring Soon."
        {...getFieldProps("expiringSoonDays")}
      />
      {submitError && (
        <Typography as="p" role="alert" className="text-sm text-danger">
          {submitError}
        </Typography>
      )}
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline">
            <Typography>Cancel</Typography>
          </Button>
        </DialogClose>
        <Button type="submit" disabled={isSubmitting}>
          <Typography>{certificationType ? "Save" : "Create"}</Typography>
        </Button>
      </DialogFooter>
    </form>
  );
}

interface CertificationTypeFormDialogProps extends CertificationTypeFormProps {
  isOpen: boolean;
}

export function CertificationTypeFormDialog({ isOpen, ...props }: CertificationTypeFormDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(nextOpen) => !nextOpen && props.onClose()}>
      <DialogContent>
        <CertificationTypeForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
