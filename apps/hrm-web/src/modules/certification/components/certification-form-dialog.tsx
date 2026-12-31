"use client";

import { useAllCertificationTypes } from "@/modules/certification-type";
import { Field } from "@/shared/components/field";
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
import { VirtualSelect } from "@tomato/ui/client";
import { type FormEvent, useState } from "react";
import { certificationSchema, type CertificationDraft, type CertificationInput } from "../certification.schemas";
import type { Certification } from "../certification.types";
import { getToday, toDateInput } from "../certification.utils";

interface CertificationFormProps {
  departmentId: string;
  /** Without a certification, the form creates one. */
  certification: Certification | null;
  onSubmit: (input: CertificationInput) => Promise<void>;
  onClose: () => void;
}

function CertificationForm({ departmentId, certification, onSubmit, onClose }: CertificationFormProps) {
  const { certificationTypes, isLoading, hasError } = useAllCertificationTypes(departmentId);
  const [draft, setDraft] = useState<CertificationDraft>({
    typeId: certification?.type.id ?? "",
    number: certification?.number ?? "",
    issuer: certification?.issuer ?? "",
    issuedOn: toDateInput(certification?.issuedOn ?? null),
    expiresOn: toDateInput(certification?.expiresOn ?? null),
  });
  const [isChecked, setIsChecked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const parsed = certificationSchema.safeParse(draft);
  const getFieldProps = (field: keyof CertificationDraft) => ({
    value: draft[field],
    onChange: (value: string) => setDraft({ ...draft, [field]: value }),
    error: isChecked ? parsed.error?.issues.find(({ path }) => path[0] === field)?.message : undefined,
  });
  const typeProps = getFieldProps("typeId");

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
          ? "This certification is no longer a draft."
          : "Could not save the certification.",
      );
      setIsSubmitting(false);
    }
  }

  return (
    <form noValidate onSubmit={(event) => void handleSubmit(event)} className="grid gap-4">
      <DialogHeader>
        <DialogTitle>
          <Typography>{certification ? "Edit certification" : "New certification"}</Typography>
        </DialogTitle>
        <DialogDescription>
          <Typography>It stays a draft until it is submitted for approval.</Typography>
        </DialogDescription>
      </DialogHeader>
      <Field label="Type" error={hasError ? "Could not load the certification types." : typeProps.error}>
        {(controlProps) => (
          <VirtualSelect
            {...controlProps}
            options={certificationTypes.map(({ id, name }) => ({ value: id, label: name }))}
            value={typeProps.value}
            onValueChange={typeProps.onChange}
            placeholder={isLoading ? "Loading…" : "Choose a type"}
            searchPlaceholder="Search types"
            emptyMessage={
              certificationTypes.length === 0
                ? "This department has no types yet. Add them in Certification types."
                : "No type matches."
            }
            isDisabled={isLoading}
            className="w-full"
          />
        )}
      </Field>
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <FormField label="Number" {...getFieldProps("number")} />
        <FormField label="Issuer" {...getFieldProps("issuer")} />
        <FormField label="Issue date" type="date" max={getToday()} required {...getFieldProps("issuedOn")} />
        <FormField
          label="Expiry date"
          type="date"
          hint="Last valid day. Empty when it never expires."
          {...getFieldProps("expiresOn")}
        />
      </div>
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
          <Typography>{certification ? "Save" : "Create"}</Typography>
        </Button>
      </DialogFooter>
    </form>
  );
}

interface CertificationFormDialogProps extends CertificationFormProps {
  isOpen: boolean;
}

export function CertificationFormDialog({ isOpen, ...props }: CertificationFormDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(nextOpen) => !nextOpen && props.onClose()}>
      <DialogContent>
        <CertificationForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
