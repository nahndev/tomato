"use client";

import { Field } from "@/shared/components/field";
import { Button, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Textarea, Typography } from "@tomato/ui";
import { type FormEvent, useState } from "react";
import { CertificationReasonAction } from "../certification.constants";
import { reasonSchema } from "../certification.schemas";

interface CertificationReasonFormProps {
  action: CertificationReasonAction;
  isPending: boolean;
  onSubmit: (reason: string) => void;
  onCancel: () => void;
}

export function CertificationReasonForm({ action, isPending, onSubmit, onCancel }: CertificationReasonFormProps) {
  const [reason, setReason] = useState("");
  const [isChecked, setIsChecked] = useState(false);
  const parsed = reasonSchema.safeParse(reason);
  const isRejecting = action === CertificationReasonAction.REJECT;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsChecked(true);
    if (parsed.success) onSubmit(parsed.data);
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-4">
      <DialogHeader>
        <DialogTitle>
          <Typography>{isRejecting ? "Reject the certification" : "Revoke the certification"}</Typography>
        </DialogTitle>
        <DialogDescription>
          <Typography>
            {isRejecting ? "It can be reopened, corrected and submitted again." : "This action cannot be undone."}
          </Typography>
        </DialogDescription>
      </DialogHeader>
      <Field label="Reason" error={isChecked ? parsed.error?.issues[0]?.message : undefined}>
        {(controlProps) => (
          <Textarea {...controlProps} autoFocus value={reason} onChange={(event) => setReason(event.target.value)} />
        )}
      </Field>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          <Typography>Back</Typography>
        </Button>
        <Button type="submit" className="danger" disabled={isPending}>
          <Typography>{isRejecting ? "Reject" : "Revoke"}</Typography>
        </Button>
      </DialogFooter>
    </form>
  );
}
