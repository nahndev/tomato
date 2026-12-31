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
import { jobSchema, type JobDraft, type JobInput } from "../job.schemas";
import type { Job } from "../job.types";

interface JobFormProps {
  /** Without a job, the form creates one. */
  job: Job | null;
  onSubmit: (input: JobInput) => Promise<void>;
  onClose: () => void;
}

function JobForm({ job, onSubmit, onClose }: JobFormProps) {
  const [draft, setDraft] = useState<JobDraft>({ name: job?.name ?? "" });
  const [isChecked, setIsChecked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const parsed = jobSchema.safeParse(draft);
  const getFieldProps = (field: keyof JobDraft) => ({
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
          : "Could not save the job.",
      );
      setIsSubmitting(false);
    }
  }

  return (
    <form noValidate onSubmit={(event) => void handleSubmit(event)} className="grid gap-4">
      <DialogHeader>
        <DialogTitle>
          <Typography>{job ? "Edit job" : "New job"}</Typography>
        </DialogTitle>
        <DialogDescription>
          <Typography>The name is unique in the department.</Typography>
        </DialogDescription>
      </DialogHeader>
      <FormField label="Name" required {...getFieldProps("name")} />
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
          <Typography>{job ? "Save" : "Create"}</Typography>
        </Button>
      </DialogFooter>
    </form>
  );
}

interface JobFormDialogProps extends JobFormProps {
  isOpen: boolean;
}

export function JobFormDialog({ isOpen, ...props }: JobFormDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(nextOpen) => !nextOpen && props.onClose()}>
      <DialogContent>
        <JobForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
